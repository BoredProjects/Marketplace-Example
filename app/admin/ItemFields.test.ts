import { describe, expect, it } from "vitest";
import { initialInventory } from "../inventory";
import { draftFromItem, emptyItemDraft, validateItemDraft } from "./ItemFields";

const draft = { ...emptyItemDraft, name: " Rug ", category: "Home", price: "$1,049.50", stock: "4" };

describe("validateItemDraft", () => {
  it("turns typed text into item fields", () => {
    expect(validateItemDraft(draft)).toEqual({ ...emptyItemDraft, name: "Rug", category: "Home", price: 1049.5, stock: 4 });
  });

  it("requires name, category, price and stock", () => {
    for (const key of ["name", "category", "price", "stock"] as const) {
      expect(validateItemDraft({ ...draft, [key]: "  " }), key).toBe("Please fill in all required fields.");
    }
  });

  it("rejects bad prices and stock", () => {
    expect(validateItemDraft({ ...draft, price: "free" })).toMatch(/Price must be a number/);
    for (const stock of ["-1", "1.5", "lots"]) {
      expect(validateItemDraft({ ...draft, stock }), stock).toMatch(/Stock must be a whole number/);
    }
  });

  it("allows zero stock", () => {
    expect(validateItemDraft({ ...draft, stock: "0" })).toMatchObject({ stock: 0 });
  });

  it("every seed item survives a trip through the edit form", () => {
    for (const item of initialInventory) expect(validateItemDraft(draftFromItem(item))).toEqual(item);
  });
});
