import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.cwd());
const appSrc = fs.readFileSync(path.join(root, "server/src/app.ts"), "utf-8");

const mounts = [...appSrc.matchAll(/app\.use\("([^"]+)",\s*(\w+)\)/g)].map((m) => ({
  prefix: m[1],
  routerVar: m[2],
}));

const routerFileMap = {
  authRouter: "server/src/routes/auth.ts",
  productsRouter: "server/src/routes/products.ts",
  ordersRouter: "server/src/routes/orders.ts",
  operatorOrdersRouter: "server/src/routes/operatorOrders.ts",
  operatorProductsRouter: "server/src/routes/operatorProducts.ts",
  operatorAnalyticsRouter: "server/src/routes/operatorAnalytics.ts",
};

const routes = [];
for (const m of appSrc.matchAll(/app\.(get|post|put|patch|delete)\("([^"]+)"/g)) {
  if (m[2] !== "*") routes.push({ method: m[1].toUpperCase(), path: m[2] });
}
for (const { prefix, routerVar } of mounts) {
  const rel = routerFileMap[routerVar];
  if (!rel) continue;
  const src = fs.readFileSync(path.join(root, rel), "utf-8");
  for (const m of src.matchAll(/Router\.(get|post|put|patch|delete)\(\s*"([^"]+)"/g)) {
    const sub = m[2] === "/" ? "" : m[2];
    routes.push({ method: m[1].toUpperCase(), path: `${prefix}${sub}` });
  }
}

for (const r of routes) {
  console.log(`${r.method.padEnd(6)} ${r.path}`);
}
