"use client";

import { createContext, useContext, useEffect, useMemo, useReducer, useRef, ReactNode } from "react";
import { Item } from "./inventory";
import { Vendor } from "./vendors";
import {
  CartLine,
  DemoState,
  Order,
  STORAGE_KEY,
  buildOrder,
  cartCount,
  cartLines,
  cartTotal,
  demoReducer,
  initialDemoState,
  parseSavedState,
} from "./lib/store";

interface MarketplaceContextType {
  inventory: Item[];
  vendors: Vendor[];
  orders: Order[];
  cart: CartLine[];
  cartCount: number;
  cartTotal: number;
  addToCart: (itemId: number) => void;
  adjustCartQuantity: (itemId: number, delta: number) => void;
  addInventoryItem: (item: Item, vendorId: number, vendorPrice: number) => void;
  updateInventoryItem: (item: Item) => void;
  deleteInventoryItem: (itemId: number) => void;
  saveVendor: (vendor: Vendor) => void;
  placeOrder: (customerName: string, customerEmail: string) => Order;
  resetDemo: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextType | null>(null);

export function MarketplaceProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(demoReducer, initialDemoState);
  const loaded = useRef(false);

  // Save after every change, but only once the saved copy has been read,
  // so the first render can't overwrite it with the seed data.
  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage full or blocked (e.g. private mode): the demo still works for this visit.
    }
  }, [state]);

  // Restore the visitor's demo data. This runs after the first render so the
  // server-rendered HTML and the first client render match.
  useEffect(() => {
    let saved: DemoState | null = null;
    try {
      saved = parseSavedState(localStorage.getItem(STORAGE_KEY));
    } catch {
      // Storage blocked: start from the seed data.
    }
    if (saved) dispatch({ type: "hydrate", state: saved });
    loaded.current = true;
  }, []);

  const value = useMemo<MarketplaceContextType>(() => {
    const lines = cartLines(state);
    return {
      inventory: state.inventory,
      vendors: state.vendors,
      orders: state.orders,
      cart: lines,
      cartCount: cartCount(lines),
      cartTotal: cartTotal(lines),
      addToCart: (itemId) => dispatch({ type: "addToCart", itemId }),
      adjustCartQuantity: (itemId, delta) => dispatch({ type: "adjustCartQuantity", itemId, delta }),
      addInventoryItem: (item, vendorId, vendorPrice) => dispatch({ type: "addItem", item, vendorId, vendorPrice }),
      updateInventoryItem: (item) => dispatch({ type: "updateItem", item }),
      deleteInventoryItem: (itemId) => dispatch({ type: "deleteItem", itemId }),
      saveVendor: (vendor) => dispatch({ type: "saveVendor", vendor }),
      placeOrder: (customerName, customerEmail) => {
        const order = buildOrder(lines, { name: customerName, email: customerEmail }, new Date());
        dispatch({ type: "placeOrder", order });
        return order;
      },
      resetDemo: () => dispatch({ type: "reset" }),
    };
  }, [state]);

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>;
}

export function useMarketplace() {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) throw new Error("useMarketplace must be used inside MarketplaceProvider");
  return ctx;
}
