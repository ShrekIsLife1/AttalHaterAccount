const API_BASE_URL = import.meta.env.VITE_API_URL ?? "";

export type Role = "CUSTOMER" | "OPERATOR";

export interface User {
  id: string | number;
  name: string;
  email: string;
  role: Role;
}

export interface AuthResponse {
  user: User;
}

export interface ApiError {
  error: string;
  details?: string[];
}

export interface Product {
  id: number;
  name: string;
  description?: string | null;
  priceMinor: number;
  stockQuantity: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
  updatedByOperatorId?: number | null;
}

export interface OperatorProductInput {
  name?: string;
  description?: string | null;
  priceMinor?: number;
  stockQuantity?: number;
  isActive?: boolean;
}

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  quantity: number;
  unitPriceAtOrder: number;
  product?: Product;
}

export interface OrderStatusHistoryEntry {
  id: number;
  orderId: number;
  fromStatus?: string | null;
  toStatus: string;
  changedByUserId: number;
  reason?: string | null;
  createdAt: string;
}

export interface Order {
  id: number;
  customerId: number;
  status: string;
  paymentStatus?: string;
  totalMinor: number;
  createdAt: string;
  acceptedAt?: string | null;
  acceptedByOperatorId?: number | null;
  paidAt?: string | null;
  paymentReference?: string | null;
  rejectionReason?: string | null;
  rejectedAt?: string | null;
  cancelledAt?: string | null;
  items: OrderItem[];
  statusHistory?: OrderStatusHistoryEntry[];
}

export interface CartItem {
  product: Product;
  quantity: number;
}

/**
 * Helper to format satang (minor units) to Thai Baht string
 * e.g. 75000 -> "฿750.00"
 */
export function formatTHB(minor: number): string {
  const baht = minor / 100;
  return `฿${baht.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Perform login request with HttpOnly session cookie
 */
export async function login(email: string, password: string): Promise<User> {
  const response = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "include",
    body: JSON.stringify({ email, password })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Invalid email or password");
  }

  return (data as AuthResponse).user;
}

/**
 * Fetch current authenticated user identity
 */
export async function getMe(): Promise<User | null> {
  const response = await fetch(`${API_BASE_URL}/api/auth/me`, {
    method: "GET",
    credentials: "include"
  });

  if (!response.ok) {
    return null;
  }

  const data = await response.json().catch(() => ({}));
  return (data as AuthResponse).user || null;
}

/**
 * Invalidate session on server and clear cookie
 */
export async function logout(): Promise<void> {
  await fetch(`${API_BASE_URL}/api/auth/logout`, {
    method: "POST",
    credentials: "include"
  });
}

/**
 * Fetch active products catalog with optional keyword search (`?q=`)
 */
export async function getProducts(q?: string): Promise<Product[]> {
  const trimmed = q?.trim();
  const query = trimmed ? `?q=${encodeURIComponent(trimmed)}` : "";
  const response = await fetch(`${API_BASE_URL}/api/products${query}`, {
    method: "GET",
    credentials: "include"
  });

  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw new Error(data.error || "Failed to fetch products");
  }

  return response.json();
}

/**
 * Create a new order with requested items
 */
export async function createOrder(items: { productId: number; quantity: number }[]): Promise<Order> {
  const response = await fetch(`${API_BASE_URL}/api/orders`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "include",
    body: JSON.stringify({ items })
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Failed to place order");
  }

  return data.order;
}

/**
 * Fetch orders for authenticated customer with optional status filter
 */
export async function getMyOrders(status?: string): Promise<Order[]> {
  const trimmedStatus = status?.trim();
  const query = trimmedStatus ? `?status=${encodeURIComponent(trimmedStatus)}` : "";
  const response = await fetch(`${API_BASE_URL}/api/orders${query}`, {
    method: "GET",
    credentials: "include"
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Failed to fetch orders");
  }

  return data.orders || [];
}

/**
 * Fetch a single order by ID
 */
export async function getOrderById(id: number): Promise<Order> {
  const response = await fetch(`${API_BASE_URL}/api/orders/${id}`, {
    method: "GET",
    credentials: "include"
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Order not found");
  }

  return data.order;
}

/**
 * Cancel a PLACED order (Customer owner, F-07)
 */
export async function cancelOrder(id: number): Promise<Order> {
  const response = await fetch(`${API_BASE_URL}/api/orders/${id}/cancel`, {
    method: "POST",
    credentials: "include"
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to cancel order");
  }
  return data.order;
}

/**
 * Reject a PLACED/ACCEPTED order with reason (Operator, F-07)
 */
export async function rejectOrder(id: number, reason: string): Promise<Order> {
  const response = await fetch(`${API_BASE_URL}/api/operator/orders/${id}/reject`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ reason })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to reject order");
  }
  return data.order;
}

/**
 * Trigger simulated payment on an eligible order (Customer owner, F-09)
 */
export async function payOrder(id: number, outcome: "SUCCESS" | "FAIL"): Promise<Order> {
  const response = await fetch(`${API_BASE_URL}/api/orders/${id}/pay`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ outcome })
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to process simulated payment");
  }
  return data.order;
}

/**
 * Fetch incoming/active orders queue for operators with optional filters
 * F-05 / F-08 / F-11 / AC-14, AC-33, AC-45
 */
export async function getOperatorOrders(
  scope: "incoming" | "active" = "active",
  filters?: { status?: string; email?: string; from?: string; to?: string }
): Promise<Order[]> {
  const params = new URLSearchParams();
  if (scope === "active") params.set("scope", "active");
  if (filters?.status?.trim()) params.set("status", filters.status.trim());
  if (filters?.email?.trim()) params.set("email", filters.email.trim());
  if (filters?.from?.trim()) params.set("from", filters.from.trim());
  if (filters?.to?.trim()) params.set("to", filters.to.trim());
  const qs = params.toString();
  const query = qs ? `?${qs}` : "";
  const response = await fetch(`${API_BASE_URL}/api/operator/orders${query}`, {
    method: "GET",
    credentials: "include"
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Failed to fetch operator orders");
  }

  return Array.isArray(data) ? data : data.orders || [];
}

/**
 * Advance fulfillment ACCEPTED -> PREPARING (Operator, F-08)
 */
export async function prepareOrder(id: number): Promise<Order> {
  const response = await fetch(`${API_BASE_URL}/api/operator/orders/${id}/prepare`, {
    method: "POST",
    credentials: "include"
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to mark order as preparing");
  }
  return data.order;
}

/**
 * Advance fulfillment PREPARING -> READY (Operator, F-08)
 */
export async function readyOrder(id: number): Promise<Order> {
  const response = await fetch(`${API_BASE_URL}/api/operator/orders/${id}/ready`, {
    method: "POST",
    credentials: "include"
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to mark order as ready");
  }
  return data.order;
}

/**
 * Complete fulfillment READY -> COMPLETED (Operator, requires PAID, F-08)
 */
export async function completeOrder(id: number): Promise<Order> {
  const response = await fetch(`${API_BASE_URL}/api/operator/orders/${id}/complete`, {
    method: "POST",
    credentials: "include"
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to complete order");
  }
  return data.order;
}

/**
 * Accept a placed order as operator
 * F-05 / AC-15, AC-16 / TEST-19, TEST-20
 */
export async function acceptOrder(id: number): Promise<Order> {
  const response = await fetch(`${API_BASE_URL}/api/operator/orders/${id}/accept`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "include"
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Failed to accept order");
  }

  return data.order;
}

async function parseOperatorProductResponse(
  response: Response,
  fallbackError: string
): Promise<Product> {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const fieldDetails =
      data.fields && typeof data.fields === "object"
        ? Object.entries(data.fields)
            .map(([k, v]) => `${k}: ${v}`)
            .join("; ")
        : "";
    const message = fieldDetails
      ? `${data.error || fallbackError} (${fieldDetails})`
      : data.error || fallbackError;
    throw new Error(message);
  }
  return data.product;
}

/**
 * Fetch all active and inactive products for operators (F-06 / AC-19..AC-24)
 */
export async function getOperatorProducts(): Promise<Product[]> {
  const response = await fetch(`${API_BASE_URL}/api/operator/products`, {
    method: "GET",
    credentials: "include"
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || "Failed to fetch operator catalog");
  }

  return data.products || [];
}

/**
 * Create a new catalog product as operator (F-06 / AC-19, AC-20)
 */
export async function createOperatorProduct(
  payload: Required<Pick<OperatorProductInput, "name" | "priceMinor" | "stockQuantity">> &
    Partial<Pick<OperatorProductInput, "description" | "isActive">>
): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/api/operator/products`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "include",
    body: JSON.stringify(payload)
  });

  return parseOperatorProductResponse(response, "Failed to create product");
}

/**
 * Update an existing catalog product or toggle active flag (F-06 / AC-21, AC-22)
 */
export async function updateOperatorProduct(
  id: number,
  payload: OperatorProductInput
): Promise<Product> {
  const response = await fetch(`${API_BASE_URL}/api/operator/products/${id}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json"
    },
    credentials: "include",
    body: JSON.stringify(payload)
  });

  return parseOperatorProductResponse(response, "Failed to update product");
}

export interface AnalyticsSummary {
  totalOrders: number;
  completedOrders: number;
  cancelledOrRejectedOrders: number;
  netRevenueMinor: number;
  grossActiveRevenueMinor: number;
  statusBreakdown: Record<string, number>;
  paymentBreakdown: Record<string, number>;
  topProducts: { productId: number; name: string; unitsSold: number; revenueMinor: number }[];
  dailySummary: { date: string; orderCount: number; netRevenueMinor: number }[];
}

/**
 * Fetch operator sales & order analytics (Operator, F-10)
 */
export async function getOperatorAnalytics(from?: string, to?: string): Promise<AnalyticsSummary> {
  const params = new URLSearchParams();
  if (from) params.set("from", from);
  if (to) params.set("to", to);
  const qs = params.toString();
  const response = await fetch(`${API_BASE_URL}/api/operator/analytics${qs ? `?${qs}` : ""}`, {
    method: "GET",
    credentials: "include",
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Failed to load analytics");
  }
  return data.summary;
}
