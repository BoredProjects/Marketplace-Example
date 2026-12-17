import { describe, expect, it } from "vitest";
import { formatPrice, parsePrice } from "./money";

describe("formatPrice", () => {
  it("formats dollars with cents and thousands separators", () => {
    expect(formatPrice(249)).toBe("$249.00");
    expect(formatPrice(59.99)).toBe("$59.99");
    expect(formatPrice(1249.5)).toBe("$1,249.50");
  });
});

describe("parsePrice", () => {
  it("accepts plain numbers, a leading $ and commas", () => {
    expect(parsePrice("49.99")).toBe(49.99);
    expect(parsePrice("$1,249.50")).toBe(1249.5);
    expect(parsePrice(" 12 ")).toBe(12);
  });

  it("rounds to cents", () => {
    expect(parsePrice("10.005")).toBe(10.01);
  });

  it("rejects anything that isn't a non-negative price", () => {
    for (const bad of ["", "abc", "-5", "12.3.4", "1e3", "$"]) {
      expect(parsePrice(bad)).toBeNull();
    }
  });
});
