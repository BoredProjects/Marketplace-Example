import { describe, expect, it } from "vitest";
import { initialInventory } from "./inventory";
import { vendors } from "./vendors";

describe("seed data", () => {
  it("has unique item and vendor ids", () => {
    expect(new Set(initialInventory.map((i) => i.id)).size).toBe(initialInventory.length);
    expect(new Set(vendors.map((v) => v.id)).size).toBe(vendors.length);
  });

  it("vendor records match the inventory's names and prices", () => {
    for (const link of vendors.flatMap((v) => v.items)) {
      const item = initialInventory.find((i) => i.id === link.itemId);
      expect(item, `item ${link.itemId}`).toMatchObject({ name: link.itemName, price: link.resellPrice });
    }
  });
});
