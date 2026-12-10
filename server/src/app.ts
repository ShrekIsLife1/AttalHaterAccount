import express, { Request, Response } from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "node:path";
import fs from "node:fs";
import { getPrisma } from "./prisma.js";
import { authMiddleware, requireRole } from "./middleware/auth.js";
import { authRouter } from "./routes/auth.js";
import { productsRouter } from "./routes/products.js";
import { ordersRouter } from "./routes/orders.js";
import { operatorOrdersRouter } from "./routes/operatorOrders.js";
import { operatorProductsRouter } from "./routes/operatorProducts.js";
import { operatorAnalyticsRouter } from "./routes/operatorAnalytics.js";

// Initialize Prisma
void getPrisma();

export const app = express();

app.use(cors({
  origin: process.env.CORS_ORIGIN || "http://localhost:5173",
  credentials: true
}));
app.use(express.json());
app.use(cookieParser());
app.use(authMiddleware);

// Routes
app.use("/api/auth", authRouter);
app.use("/api/products", productsRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/operator/orders", operatorOrdersRouter);
app.use("/api/operator/products", operatorProductsRouter);
app.use("/api/operator/analytics", operatorAnalyticsRouter);

// Health check (lightweight, no DB dependency) - TEST-L5-05
app.get("/api/health", (_req: Request, res: Response) => {
  res.status(200).json({ status: "ok", service: "TokTickIT API" });
});

// Readiness probe (verifies database connectivity) - TEST-L5-06
app.get("/api/ready", async (_req: Request, res: Response) => {
  try {
    const prisma = getPrisma();
    await prisma.$queryRaw`SELECT 1`;
    res.status(200).json({ status: "ready", db: "connected" });
  } catch {
    res.status(503).json({ status: "not_ready", db: "disconnected" });
  }
});

// Version endpoint (returns GIT_SHA from environment, no secret leakage) - TEST-L5-07
app.get("/api/version", (_req: Request, res: Response) => {
  res.status(200).json({ commit: process.env.GIT_SHA || "unknown" });
});

// Protected test endpoint for RBAC validation
app.get("/api/test/operator-only", requireRole("OPERATOR"), (_req: Request, res: Response) => {
  res.status(200).json({ message: "Operator authorized" });
});

// Unknown /api/* routes return uniform JSON 404 (NFR-07)
app.use("/api", (_req: Request, res: Response) => {
  res.status(404).json({ error: "API endpoint not found" });
});

// Central error handler: uniform { error: string } envelope without stack/internal leaks (NFR-07)
app.use((err: unknown, _req: Request, res: Response, _next: express.NextFunction) => {
  const errObj = err as { status?: number; statusCode?: number; type?: string };
  if (errObj?.type === "entity.parse.failed" || errObj?.status === 400) {
    res.status(400).json({ error: "Invalid JSON request body" });
    return;
  }
  const status = typeof errObj?.status === "number" ? errObj.status : typeof errObj?.statusCode === "number" ? errObj.statusCode : 500;
  if (status >= 500) {
    res.status(status).json({ error: "Internal server error" });
    return;
  }
  res.status(status).json({ error: "Request failed" });
});

// Serve built React client in production
const clientDistCandidates = [
  path.resolve(process.cwd(), "../client/dist"),
  path.resolve(process.cwd(), "client/dist"),
  "/app/client/dist",
];
const clientDist = clientDistCandidates.find((dir) => fs.existsSync(dir));

if (clientDist) {
  app.use(express.static(clientDist));
  app.get("*", (req: Request, res: Response, next) => {
    if (req.path.startsWith("/api")) {
      return next();
    }
    res.sendFile(path.join(clientDist, "index.html"));
  });
}

export default app;
