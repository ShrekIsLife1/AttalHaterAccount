const POSTGRES_INT4_MAX = 2_147_483_647;

/**
 * Parses a route parameter into a strictly positive 32-bit signed integer ID.
 * Returns null for decimals, scientific notation, zero, negatives, or INT4 overflows.
 */
export function parsePositiveIntId(raw: string): number | null {
  if (!/^\d+$/.test(raw)) {
    return null;
  }
  const parsed = Number(raw);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > POSTGRES_INT4_MAX) {
    return null;
  }
  return parsed;
}
