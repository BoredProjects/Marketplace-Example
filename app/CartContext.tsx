"use client";

import { createContext, useContext, useState, ReactNode } from "react";
import { Item, initialInventory } from "./inventory";
import { Vendor, vendors as initialVendors } from "./vendors";

interface CartEntry {
  item: Item;
  quantity: number;
}

export interface Order {
  id: string;
  placedAt: string;
  customerName: string;
  customerEmail: string;
  items: { name: string; quantity: number; price: string }[];
  total: number;
}

interface CartContextType {
  cart: CartEntry[];
  inventory: Item[];
  vendors: Vendor[];
  orders: Order[];
  addToCart: (item: Item) => void;
  adjustCartQuantity: (itemId: number, delta: number) => void;
  addInventoryItem: (item: Item) => void;
  updateInventoryItem: (item: Item) => void;
  deleteInventoryItem: (itemId: number) => void;
  addVendor: (vendor: Vendor) => void;
  placeOrder: (customerName: string, customerEmail: string) => Order;
  cartCount: number;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [inventory, setInventory] = useState<Item[]>(initialInventory);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>(initialVendors);
  const [orders, setOrders] = useState<Order[]>([]);

  const addToCart = (item: Item) => {
    if (item.stock === 0) return;
    setInventory((prev) =>
      prev.map((i) => i.id === item.id ? { ...i, stock: i.stock - 1 } : i)
    );
    setCart((prev) => {
      const existing = prev.find((e) => e.item.id === item.id);
      if (existing) return prev.map((e) => e.item.id === item.id ? { ...e, quantity: e.quantity + 1 } : e);
      return [...prev, { item, quantity: 1 }];
    });
  };

  const adjustCartQuantity = (itemId: number, delta: number) => {
    const entry = cart.find((e) => e.item.id === itemId);
    if (!entry) return;
    const newQty = entry.quantity + delta;
    setInventory((prev) =>
      prev.map((i) => i.id === itemId ? { ...i, stock: i.stock - delta } : i)
    );
    if (newQty <= 0) {
      setCart((prev) => prev.filter((e) => e.item.id !== itemId));
    } else {
      setCart((prev) => prev.map((e) => e.item.id === itemId ? { ...e, quantity: newQty } : e));
    }
  };

  const addInventoryItem = (item: Item) => setInventory((prev) => [...prev, item]);

  const updateInventoryItem = (item: Item) => {
    setInventory((prev) => prev.map((i) => i.id === item.id ? item : i));
    setCart((prev) => prev.map((e) => e.item.id === item.id ? { ...e, item } : e));
  };

  const deleteInventoryItem = (itemId: number) => {
    setInventory((prev) => prev.filter((i) => i.id !== itemId));
    setCart((prev) => prev.filter((e) => e.item.id !== itemId));
  };

  const addVendor = (vendor: Vendor) => {
    setVendors((prev) => {
      const exists = prev.find((v) => v.id === vendor.id);
      if (exists) return prev.map((v) => v.id === vendor.id ? vendor : v);
      return [...prev, vendor];
    });
  };

  const placeOrder = (customerName: string, customerEmail: string): Order => {
    const order: Order = {
      id: `ORD-${Date.now()}`,
      placedAt: new Date().toLocaleString(),
      customerName,
      customerEmail,
      items: cart.map((e) => ({
        name: e.item.name,
        quantity: e.quantity,
        price: e.item.price,
      })),
      total: cart.reduce((sum, e) => sum + parseFloat(e.item.price.replace("$", "")) * e.quantity, 0),
    };
    setOrders((prev) => [order, ...prev]);
    setCart([]);
    return order;
  };

  const cartCount = cart.reduce((sum, e) => sum + e.quantity, 0);
  const cartTotal = cart.reduce((sum, e) => sum + parseFloat(e.item.price.replace("$", "")) * e.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, inventory, vendors, orders, addToCart, adjustCartQuantity, addInventoryItem, updateInventoryItem, deleteInventoryItem, addVendor, placeOrder, cartCount, cartTotal }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside CartProvider");
  return ctx;
}