export type Role = "CUSTOMER" | "OPERATOR" | "PUBLIC";

export interface EndpointSpec {
  method: "get" | "post" | "patch";
  path: string;
  samplePath: (ids: { ownOrderId: number; otherOrderId: number; productId: number }) => string;
  otherCustomerPath?: (ids: { otherOrderId: number }) => string;
  allowedRoles: Role[];
  body?: Record<string, unknown>;
}

export const ENDPOINT_MATRIX: EndpointSpec[] = [
  { method: "get", path: "/api/health", samplePath: () => "/api/health", allowedRoles: ["PUBLIC"] },
  { method: "get", path: "/api/ready", samplePath: () => "/api/ready", allowedRoles: ["PUBLIC"] },
  { method: "get", path: "/api/version", samplePath: () => "/api/version", allowedRoles: ["PUBLIC"] },
  { method: "get", path: "/api/products", samplePath: () => "/api/products", allowedRoles: ["PUBLIC"] },
  { method: "post", path: "/api/auth/login", samplePath: () => "/api/auth/login", allowedRoles: ["PUBLIC"] },
  { method: "post", path: "/api/auth/logout", samplePath: () => "/api/auth/logout", allowedRoles: ["PUBLIC"] },

  { method: "get", path: "/api/auth/me", samplePath: () => "/api/auth/me", allowedRoles: ["CUSTOMER", "OPERATOR"] },

  {
    method: "post",
    path: "/api/orders",
    samplePath: () => "/api/orders",
    allowedRoles: ["CUSTOMER"],
    body: { items: [] },
  },
  { method: "get", path: "/api/orders", samplePath: () => "/api/orders", allowedRoles: ["CUSTOMER"] },
  {
    method: "get",
    path: "/api/orders/:id",
    samplePath: ({ ownOrderId }) => `/api/orders/${ownOrderId}`,
    otherCustomerPath: ({ otherOrderId }) => `/api/orders/${otherOrderId}`,
    allowedRoles: ["CUSTOMER", "OPERATOR"],
  },
  {
    method: "post",
    path: "/api/orders/:id/cancel",
    samplePath: ({ ownOrderId }) => `/api/orders/${ownOrderId}/cancel`,
    otherCustomerPath: ({ otherOrderId }) => `/api/orders/${otherOrderId}/cancel`,
    allowedRoles: ["CUSTOMER"],
  },
  {
    method: "post",
    path: "/api/orders/:id/pay",
    samplePath: ({ ownOrderId }) => `/api/orders/${ownOrderId}/pay`,
    otherCustomerPath: ({ otherOrderId }) => `/api/orders/${otherOrderId}/pay`,
    allowedRoles: ["CUSTOMER"],
    body: { outcome: "SUCCESS" },
  },

  { method: "get", path: "/api/test/operator-only", samplePath: () => "/api/test/operator-only", allowedRoles: ["OPERATOR"] },
  { method: "get", path: "/api/operator/orders", samplePath: () => "/api/operator/orders", allowedRoles: ["OPERATOR"] },
  {
    method: "patch",
    path: "/api/operator/orders/:id/accept",
    samplePath: ({ ownOrderId }) => `/api/operator/orders/${ownOrderId}/accept`,
    allowedRoles: ["OPERATOR"],
  },
  {
    method: "post",
    path: "/api/operator/orders/:id/reject",
    samplePath: ({ ownOrderId }) => `/api/operator/orders/${ownOrderId}/reject`,
    allowedRoles: ["OPERATOR"],
    body: { reason: "No stock" },
  },
  {
    method: "post",
    path: "/api/operator/orders/:id/prepare",
    samplePath: ({ ownOrderId }) => `/api/operator/orders/${ownOrderId}/prepare`,
    allowedRoles: ["OPERATOR"],
  },
  {
    method: "post",
    path: "/api/operator/orders/:id/ready",
    samplePath: ({ ownOrderId }) => `/api/operator/orders/${ownOrderId}/ready`,
    allowedRoles: ["OPERATOR"],
  },
  {
    method: "post",
    path: "/api/operator/orders/:id/complete",
    samplePath: ({ ownOrderId }) => `/api/operator/orders/${ownOrderId}/complete`,
    allowedRoles: ["OPERATOR"],
  },
  { method: "get", path: "/api/operator/products", samplePath: () => "/api/operator/products", allowedRoles: ["OPERATOR"] },
  {
    method: "post",
    path: "/api/operator/products",
    samplePath: () => "/api/operator/products",
    allowedRoles: ["OPERATOR"],
    body: {},
  },
  {
    method: "patch",
    path: "/api/operator/products/:id",
    samplePath: ({ productId }) => `/api/operator/products/${productId}`,
    allowedRoles: ["OPERATOR"],
    body: {},
  },
  { method: "get", path: "/api/operator/analytics", samplePath: () => "/api/operator/analytics", allowedRoles: ["OPERATOR"] },
];
