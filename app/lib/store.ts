import { Item, initialInventory } from "../inventory";
import { Vendor, VendorItem, vendors as initialVendors } from "../vendors";

/** A cart line stores only the item id; the item itself is always read from inventory. */
export interface CartEntry {
  itemId: number;
  quantity: number;
}

export interface CartLine {
  item: Item;
  quantity: number;
}

export interface Order {
  id: string;
  /** ISO timestamp. */
  placedAt: string;
  customerName: string;
  customerEmail: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
}

export interface DemoState {
  inventory: Item[];
  vendors: Vendor[];
  cart: CartEntry[];
  orders: Order[];
}

export const initialDemoState: DemoState = {
  inventory: initialInventory,
  vendors: initialVendors,
  cart: [],
  orders: [],
};

export type DemoAction =
  | { type: "addToCart"; itemId: number }
  | { type: "adjustCartQuantity"; itemId: number; delta: number }
  | { type: "addItem"; item: Item; vendorId: number; vendorPrice: number }
  | { type: "updateItem"; item: Item }
  | { type: "deleteItem"; itemId: number }
  | { type: "saveVendor"; vendor: Vendor }
  | { type: "placeOrder"; order: Order }
  | { type: "reset" }
  | { type: "hydrate"; state: DemoState };

/**
 * All marketplace state changes. Stock is reserved as soon as an item goes into the cart,
 * so the shop and the admin area always show what is still available.
 */
export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case "addToCart":
      return adjustCart(state, action.itemId, 1);

    case "adjustCartQuantity":
      return adjustCart(state, action.itemId, action.delta);

    case "addItem": {
      const link: VendorItem = {
        itemId: action.item.id,
        itemName: action.item.name,
        vendorPrice: action.vendorPrice,
        resellPrice: action.item.price,
      };
      return {
        ...state,
        inventory: [...state.inventory, action.item],
        vendors: state.vendors.map((v) =>
          v.id === action.vendorId ? { ...v, items: [...v.items, link] } : v
        ),
      };
    }

    case "updateItem":
      return {
        ...state,
        inventory: state.inventory.map((i) => (i.id === action.item.id ? action.item : i)),
        // Keep vendor records in step with a renamed item.
        vendors: state.vendors.map((v) => ({
          ...v,
          items: v.items.map((vi) =>
            vi.itemId === action.item.id ? { ...vi, itemName: action.item.name } : vi
          ),
        })),
      };

    case "deleteItem":
      return {
        ...state,
        inventory: state.inventory.filter((i) => i.id !== action.itemId),
        cart: state.cart.filter((e) => e.itemId !== action.itemId),
        vendors: state.vendors.map((v) => ({
          ...v,
          items: v.items.filter((vi) => vi.itemId !== action.itemId),
        })),
      };

    case "saveVendor": {
      const exists = state.vendors.some((v) => v.id === action.vendor.id);
      return {
        ...state,
        vendors: exists
          ? state.vendors.map((v) => (v.id === action.vendor.id ? action.vendor : v))
          : [...state.vendors, action.vendor],
      };
    }

    case "placeOrder":
      if (state.cart.length === 0) return state;
      return { ...state, orders: [action.order, ...state.orders], cart: [] };

    case "reset":
      return initialDemoState;

    case "hydrate":
      return action.state;
  }
}

function adjustCart(state: DemoState, itemId: number, delta: number): DemoState {
  const item = state.inventory.find((i) => i.id === itemId);
  if (!item || delta === 0) return state;

  const current = state.cart.find((e) => e.itemId === itemId)?.quantity ?? 0;
  // Can't take more than is in stock, or remove more than is in the cart.
  const applied = delta > 0 ? Math.min(delta, item.stock) : Math.max(delta, -current);
  if (applied === 0) return state;

  const quantity = current + applied;
  const cart =
    quantity === 0
      ? state.cart.filter((e) => e.itemId !== itemId)
      : current === 0
        ? [...state.cart, { itemId, quantity }]
        : state.cart.map((e) => (e.itemId === itemId ? { ...e, quantity } : e));

  return {
    ...state,
    cart,
    inventory: state.inventory.map((i) => (i.id === itemId ? { ...i, stock: i.stock - applied } : i)),
  };
}

// ── Derived values ──

export function cartLines(state: Pick<DemoState, "cart" | "inventory">): CartLine[] {
  return state.cart.flatMap((entry) => {
    const item = state.inventory.find((i) => i.id === entry.itemId);
    return item ? [{ item, quantity: entry.quantity }] : [];
  });
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((sum, l) => sum + l.quantity, 0);
}

export function cartTotal(lines: CartLine[]): number {
  // Sum in cents to avoid floating point drift (0.1 + 0.2 style errors).
  const cents = lines.reduce((sum, l) => sum + Math.round(l.item.price * 100) * l.quantity, 0);
  return cents / 100;
}

export function buildOrder(
  lines: CartLine[],
  customer: { name: string; email: string },
  now: Date
): Order {
  return {
    id: `ORD-${now.getTime()}`,
    placedAt: now.toISOString(),
    customerName: customer.name,
    customerEmail: customer.email,
    items: lines.map((l) => ({ name: l.item.name, quantity: l.quantity, price: l.item.price })),
    total: cartTotal(lines),
  };
}

// ── Persistence ──

export const STORAGE_KEY = "your-marketplace-demo:v1";

/** Read saved state, ignoring anything missing, corrupt or from an older shape. */
export function parseSavedState(raw: string | null): DemoState | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<DemoState>;
    const arrays = [data.inventory, data.vendors, data.cart, data.orders];
    if (!arrays.every(Array.isArray)) return null;
    if (data.inventory!.some((i) => typeof i?.price !== "number")) return null;
    return data as DemoState;
  } catch {
    return null;
  }
}
