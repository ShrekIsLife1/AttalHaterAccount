export const MAX_PRODUCT_NAME_LENGTH = 100;
export const MAX_PRODUCT_DESC_LENGTH = 500;
export const MAX_PRICE_MINOR = 10_000_000;
export const MAX_STOCK_QUANTITY = 100_000;

export interface ValidatedProductInput {
  name?: string;
  description?: string | null;
  priceMinor?: number;
  stockQuantity?: number;
  isActive?: boolean;
}

export type ProductValidationResult =
  | { valid: true; data: ValidatedProductInput }
  | { valid: false; error: string; fields: Record<string, string> };

/**
 * Validates create or partial update payloads for operator catalog products (F-06 / BR-09).
 */
export function validateProductInput(
  raw: unknown,
  mode: "create" | "update"
): ProductValidationResult {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return {
      valid: false,
      error: "Invalid product payload",
      fields: { body: "Expected JSON object" },
    };
  }

  const body = raw as Record<string, unknown>;
  const fields: Record<string, string> = {};
  const data: ValidatedProductInput = {};

  if (mode === "create" || body.name !== undefined) {
    if (typeof body.name !== "string") {
      fields.name = "Product name must be a string";
    } else {
      const trimmed = body.name.trim();
      if (trimmed.length < 1 || trimmed.length > MAX_PRODUCT_NAME_LENGTH) {
        fields.name = `Product name must be between 1 and ${MAX_PRODUCT_NAME_LENGTH} characters`;
      } else {
        data.name = trimmed;
      }
    }
  }

  if (body.description !== undefined) {
    if (body.description === null) {
      data.description = null;
    } else if (typeof body.description !== "string") {
      fields.description = "Description must be a string or null";
    } else {
      const trimmedDesc = body.description.trim();
      if (trimmedDesc.length > MAX_PRODUCT_DESC_LENGTH) {
        fields.description = `Description must not exceed ${MAX_PRODUCT_DESC_LENGTH} characters`;
      } else {
        data.description = trimmedDesc.length > 0 ? trimmedDesc : null;
      }
    }
  }

  if (mode === "create" || body.priceMinor !== undefined) {
    if (
      typeof body.priceMinor !== "number" ||
      !Number.isInteger(body.priceMinor) ||
      body.priceMinor < 1 ||
      body.priceMinor > MAX_PRICE_MINOR
    ) {
      fields.priceMinor = `priceMinor must be an integer between 1 and ${MAX_PRICE_MINOR}`;
    } else {
      data.priceMinor = body.priceMinor;
    }
  }

  if (mode === "create" || body.stockQuantity !== undefined) {
    if (
      typeof body.stockQuantity !== "number" ||
      !Number.isInteger(body.stockQuantity) ||
      body.stockQuantity < 0 ||
      body.stockQuantity > MAX_STOCK_QUANTITY
    ) {
      fields.stockQuantity = `stockQuantity must be an integer between 0 and ${MAX_STOCK_QUANTITY}`;
    } else {
      data.stockQuantity = body.stockQuantity;
    }
  }

  if (body.isActive !== undefined) {
    if (typeof body.isActive !== "boolean") {
      fields.isActive = "isActive must be a boolean";
    } else {
      data.isActive = body.isActive;
    }
  } else if (mode === "create") {
    data.isActive = true;
  }

  if (Object.keys(fields).length > 0) {
    const firstMsg = Object.values(fields)[0];
    return { valid: false, error: firstMsg, fields };
  }

  if (mode === "update" && Object.keys(data).length === 0) {
    return {
      valid: false,
      error: "At least one updatable field must be provided",
      fields: { body: "No valid fields provided" },
    };
  }

  return { valid: true, data };
}
