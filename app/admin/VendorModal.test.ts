import { describe, expect, it } from "vitest";
import { DEFAULT_TEMPLATE, fillTemplate } from "./VendorModal";

describe("fillTemplate", () => {
  it("leaves the template alone when no items are selected", () => {
    expect(fillTemplate(DEFAULT_TEMPLATE, [])).toBe(DEFAULT_TEMPLATE);
  });

  it("fills in one item", () => {
    expect(fillTemplate("Low on [ITEM].", ["Desk Lamp"])).toBe("Low on Desk Lamp's.");
  });

  it("joins several items with commas and 'and', everywhere [ITEM] appears", () => {
    expect(fillTemplate("[ITEM] / [ITEM]", ["A", "B", "C"])).toBe("A's, B's and C's / A's, B's and C's");
  });

  // Known bug: String.replace treats "$$" and "$&" in the item name as special patterns.
  // it.fails goes red once this is fixed; change it to a plain it() then.
  it.fails("keeps dollar signs in item names", () => {
    expect(fillTemplate("[ITEM]", ["Big $$ Mug"])).toBe("Big $$ Mug's");
  });
});
