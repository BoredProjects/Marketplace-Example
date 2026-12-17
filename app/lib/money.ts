const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** Format a dollar amount for display, e.g. 1249.5 -> "$1,249.50". */
export function formatPrice(amount: number): string {
  return usd.format(amount);
}

/**
 * Parse a price typed by a user ("49.99", "$1,249.50", " 12 ").
 * Returns the amount rounded to cents, or null if it is not a valid non-negative price.
 */
export function parsePrice(input: string): number | null {
  const cleaned = input.trim().replace(/^\$/, "").replace(/,/g, "");
  if (!/^\d+(\.\d+)?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100) / 100;
}
