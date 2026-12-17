import { describe, expect, it } from "vitest";
import { Item } from "../inventory";
import {
  DemoState,
  buildOrder,
  cartCount,
  cartLines,
  cartTotal,
  demoReducer,
  initialDemoState,
  parseSavedState,
} from "./store";

const item = (overrides: Partial<Item> = {}): Item => ({
  id: 1, name: "Chair", category: "Furniture", stock: 3, price: 10, badge: "New", emoji: "🪑", bg: "#fff",
  ...overrides,
});

const state = (overrides: Partial<DemoState> = {}): DemoState => ({
  inventory: [item(), item({ id: 2, name: "Lamp", price: 0.1, stock: 5 })],
  vendors: [{ id: 1, name: "Acme", contactName: "A", contactEmail: "a@x.com", phone: "1", items: [{ itemId: 1, itemName: "Chair", vendorPrice: 4, resellPrice: 10 }] }],
  cart: [],
  orders: [],
  ...overrides,
});

const stockOf = (s: DemoState, id: number) => s.inventory.find((i) => i.id === id)!.stock;

describe("cart", () => {
  it("adding to the cart reserves stock", () => {
    const s = demoReducer(state(), { type: "addToCart", itemId: 1 });
    expect(s.cart).toEqual([{ itemId: 1, quantity: 1 }]);
    expect(stockOf(s, 1)).toBe(2);
  });

  it("can't add more than is in stock", () => {
    let s = state();
    for (let n = 0; n < 5; n++) s = demoReducer(s, { type: "addToCart", itemId: 1 });
    expect(s.cart).toEqual([{ itemId: 1, quantity: 3 }]);
    expect(stockOf(s, 1)).toBe(0);
  });

  it("removing the last one drops the line and returns the stock", () => {
    let s = demoReducer(state(), { type: "addToCart", itemId: 1 });
    s = demoReducer(s, { type: "adjustCartQuantity", itemId: 1, delta: -1 });
    expect(s.cart).toEqual([]);
    expect(stockOf(s, 1)).toBe(3);
  });

  it("ignores removing an item that isn't in the cart", () => {
    const before = state();
    expect(demoReducer(before, { type: "adjustCartQuantity", itemId: 1, delta: -1 })).toBe(before);
  });

  it("totals in cents, so 3 × $0.10 is exactly $0.30", () => {
    const lines = cartLines(state({ cart: [{ itemId: 2, quantity: 3 }] }));
    expect(cartTotal(lines)).toBe(0.3);
    expect(cartCount(lines)).toBe(3);
  });

  it("shows the current item, so price edits reach the cart", () => {
    let s = demoReducer(state(), { type: "addToCart", itemId: 1 });
    s = demoReducer(s, { type: "updateItem", item: { ...s.inventory[0], price: 25 } });
    expect(cartTotal(cartLines(s))).toBe(25);
  });
});

describe("orders", () => {
  it("placing an order records it and empties the cart", () => {
    let s = demoReducer(state(), { type: "addToCart", itemId: 1 });
    s = demoReducer(s, { type: "addToCart", itemId: 1 });
    const order = buildOrder(cartLines(s), { name: "Jane", email: "jane@example.com" }, new Date("2026-01-02T03:04:05Z"));
    s = demoReducer(s, { type: "placeOrder", order });

    expect(order).toMatchObject({
      id: "ORD-1767323045000",
      placedAt: "2026-01-02T03:04:05.000Z",
      items: [{ name: "Chair", quantity: 2, price: 10 }],
      total: 20,
    });
    expect(s.orders).toEqual([order]);
    expect(s.cart).toEqual([]);
    expect(stockOf(s, 1)).toBe(1);
  });

  it("won't place an empty order", () => {
    const before = state();
    const order = buildOrder([], { name: "Jane", email: "j@x.com" }, new Date());
    expect(demoReducer(before, { type: "placeOrder", order })).toBe(before);
  });
});

describe("inventory and vendors", () => {
  it("a new item is linked to its vendor at the item's price", () => {
    const s = demoReducer(state(), { type: "addItem", item: item({ id: 3, name: "Desk", price: 99 }), vendorId: 1, vendorPrice: 40 });
    expect(s.inventory.map((i) => i.id)).toEqual([1, 2, 3]);
    expect(s.vendors[0].items).toContainEqual({ itemId: 3, itemName: "Desk", vendorPrice: 40, resellPrice: 99 });
  });

  it("renaming an item renames it in vendor records", () => {
    const s = demoReducer(state(), { type: "updateItem", item: item({ name: "Office Chair" }) });
    expect(s.vendors[0].items[0].itemName).toBe("Office Chair");
  });

  it("deleting an item removes it from the cart and vendor records", () => {
    let s = demoReducer(state(), { type: "addToCart", itemId: 1 });
    s = demoReducer(s, { type: "deleteItem", itemId: 1 });
    expect(s.inventory.map((i) => i.id)).toEqual([2]);
    expect(s.cart).toEqual([]);
    expect(s.vendors[0].items).toEqual([]);
  });

  it("saveVendor updates an existing vendor or adds a new one", () => {
    let s = demoReducer(state(), { type: "saveVendor", vendor: { ...state().vendors[0], name: "Acme Ltd" } });
    expect(s.vendors.map((v) => v.name)).toEqual(["Acme Ltd"]);
    s = demoReducer(s, { type: "saveVendor", vendor: { id: 2, name: "New Co", contactName: "B", contactEmail: "b@x.com", phone: "2", items: [] } });
    expect(s.vendors.map((v) => v.name)).toEqual(["Acme Ltd", "New Co"]);
  });

  it("reset restores the seed data", () => {
    const s = demoReducer(state({ orders: [] }), { type: "reset" });
    expect(s).toBe(initialDemoState);
  });
});

describe("parseSavedState", () => {
  it("round-trips saved state", () => {
    const s = state();
    expect(parseSavedState(JSON.stringify(s))).toEqual(s);
  });

  it("ignores missing, corrupt or old-format data", () => {
    expect(parseSavedState(null)).toBeNull();
    expect(parseSavedState("{not json")).toBeNull();
    expect(parseSavedState(JSON.stringify({ inventory: [] }))).toBeNull();
    // Older versions stored prices as "$10.00" strings.
    const old = { ...state(), inventory: [{ ...item(), price: "$10.00" }] };
    expect(parseSavedState(JSON.stringify(old))).toBeNull();
  });
});
