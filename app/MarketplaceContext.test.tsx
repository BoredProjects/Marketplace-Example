import { act, render, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { savedState, seedState } from "../tests/render";
import { MarketplaceProvider, useMarketplace } from "./MarketplaceContext";
import { STORAGE_KEY, initialDemoState } from "./lib/store";

const setup = () => renderHook(() => useMarketplace(), { wrapper: MarketplaceProvider });

describe("MarketplaceProvider", () => {
  it("saves changes and restores them on the next visit", () => {
    const first = setup();
    act(() => first.result.current.addToCart(1));
    expect(savedState().cart).toEqual([{ itemId: 1, quantity: 1 }]);
    first.unmount();

    const second = setup();
    expect(second.result.current.cartCount).toBe(1);
    expect(second.result.current.inventory[0].stock).toBe(initialDemoState.inventory[0].stock - 1);
  });

  it("doesn't overwrite saved data with the seed data on load", () => {
    seedState({ cart: [{ itemId: 2, quantity: 2 }] });
    setup();
    expect(savedState().cart).toEqual([{ itemId: 2, quantity: 2 }]);
  });

  it("starts from the seed data when the saved copy is corrupt", () => {
    localStorage.setItem(STORAGE_KEY, "{oops");
    expect(setup().result.current.inventory).toEqual(initialDemoState.inventory);
  });

  it("keeps working when storage is blocked", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    const { result } = setup();
    act(() => result.current.addToCart(1));
    expect(result.current.cartCount).toBe(1);
  });

  it("placeOrder returns the order it recorded", () => {
    const { result } = setup();
    act(() => result.current.addToCart(1));
    let order;
    act(() => { order = result.current.placeOrder("Jane", "jane@example.com"); });
    expect(order).toMatchObject({ customerName: "Jane", total: 249 });
    expect(result.current.orders).toEqual([order]);
    expect(result.current.cart).toEqual([]);
  });

  it("resetDemo restores the seed data", () => {
    const { result } = setup();
    act(() => result.current.deleteInventoryItem(1));
    act(() => result.current.resetDemo());
    expect(result.current.inventory).toEqual(initialDemoState.inventory);
    expect(savedState()).toEqual(initialDemoState);
  });

  it("useMarketplace explains itself when used outside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const Orphan = () => { useMarketplace(); return null; };
    expect(() => render(<Orphan />)).toThrow("inside MarketplaceProvider");
  });
});
