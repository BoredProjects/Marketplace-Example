import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { currentUrl } from "../../tests/navigation";
import { dialog, renderApp, savedState, seedState } from "../../tests/render";
import { initialInventory } from "../inventory";
import Dashboard from "./page";

const card = (name: string) => screen.getByRole("button", { name: new RegExp(`^${name}, \\$`) });
const cards = () => screen.getAllByRole("button", { name: /, \$[\d,.]+$/ });

describe("shop", () => {
  it("lists every item with its price and stock", () => {
    renderApp(<Dashboard />);
    expect(cards()).toHaveLength(initialInventory.length);
    expect(card("Laptop Stand")).toHaveTextContent("Electronics · 12 left");
    expect(card("Laptop Stand")).toHaveTextContent("$59.99");
  });

  it("filters by one or more categories", async () => {
    const { user } = renderApp(<Dashboard />);
    const furniture = screen.getByRole("button", { name: "Furniture" });
    await user.click(furniture);
    expect(furniture).toHaveAttribute("aria-pressed", "true");
    expect(cards()).toHaveLength(4);
    await user.click(screen.getByRole("button", { name: "Audio" }));
    expect(cards()).toHaveLength(5);
    await user.click(furniture);
    expect(cards()).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "Audio" }));
    expect(cards()).toHaveLength(initialInventory.length);
  });

  it("stops selling an item when its stock runs out", async () => {
    const { user } = renderApp(<Dashboard />);
    await user.click(card("Standing Desk"));
    const modal = within(dialog("Standing Desk"));
    for (let n = 0; n < 3; n++) await user.click(modal.getByRole("button", { name: "Add to cart" }));

    expect(modal.getByRole("button", { name: "Out of stock" })).toBeDisabled();
    expect(card("Standing Desk")).toHaveTextContent("Out of stock");
    expect(screen.getByRole("button", { name: "View Cart (3)" })).toBeInTheDocument();
  });

  it("opens the admin area", async () => {
    const { user } = renderApp(<Dashboard />);
    await user.click(screen.getByRole("button", { name: "Admin Dashboard" }));
    expect(currentUrl()).toBe("/admin");
  });
});

describe("cart and checkout", () => {
  const openCart = async (cart = [{ itemId: 1, quantity: 1 }, { itemId: 2, quantity: 2 }]) => {
    seedState({ cart });
    const { user } = renderApp(<Dashboard />);
    await user.click(screen.getByRole("button", { name: /view cart/i }));
    return user;
  };
  const openDetails = async () => {
    const user = await openCart();
    await user.click(screen.getByRole("button", { name: /proceed to checkout/i }));
    return user;
  };

  it("can't check out an empty cart", async () => {
    await openCart([]);
    expect(screen.getByText("No items in your cart yet.")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /checkout/i })).not.toBeInTheDocument();
  });

  it("changes quantities and the total", async () => {
    const user = await openCart();
    const cart = within(dialog("Your cart"));
    expect(cart.getByText("$368.98")).toBeInTheDocument(); // 249 + 2 × 59.99
    await user.click(cart.getByRole("button", { name: "Add one Laptop Stand" }));
    expect(cart.getByText("$428.97")).toBeInTheDocument();
    await user.click(cart.getByRole("button", { name: "Remove one Ergonomic Chair" }));
    expect(cart.queryByText("Ergonomic Chair")).not.toBeInTheDocument();
    expect(cart.getByText("$179.97")).toBeInTheDocument();
  });

  it("can't add more once the stock is used up", async () => {
    seedState({
      inventory: initialInventory.map((i) => (i.id === 1 ? { ...i, stock: 0 } : i)),
      cart: [{ itemId: 1, quantity: 10 }],
    });
    const { user } = renderApp(<Dashboard />);
    await user.click(screen.getByRole("button", { name: /view cart/i }));
    expect(screen.getByRole("button", { name: "Add one Ergonomic Chair" })).toBeDisabled();
  });

  it("asks for a name and a valid email before placing the order", async () => {
    const user = await openDetails();
    const place = screen.getByRole("button", { name: "Place order" });
    await user.click(place);
    expect(screen.getByRole("alert")).toHaveTextContent("enter your name");

    await user.type(screen.getByLabelText("Full name"), "Jane");
    await user.type(screen.getByLabelText("Email address"), "jane@nowhere");
    await user.click(place);
    expect(screen.getByRole("alert")).toHaveTextContent("valid email");
    expect(savedState().orders).toEqual([]);
  });

  it("places the order, confirms it and empties the cart", async () => {
    const user = await openDetails();
    await user.type(screen.getByLabelText("Full name"), "  Jane Smith ");
    await user.type(screen.getByLabelText("Email address"), "jane@example.com{Enter}");

    const confirmation = dialog("Order placed");
    const [order] = savedState().orders;
    expect(order).toMatchObject({ customerName: "Jane Smith", customerEmail: "jane@example.com", total: 368.98 });
    expect(confirmation).toHaveTextContent("Thanks, Jane Smith.");
    expect(confirmation).toHaveTextContent(order.id);
    expect(confirmation).toHaveTextContent("$368.98");

    await user.click(screen.getByRole("button", { name: "Continue shopping" }));
    expect(screen.getByRole("button", { name: "View Cart (0)" })).toBeInTheDocument();
  });

  it("goes back to the cart from the details step", async () => {
    const user = await openDetails();
    await user.click(screen.getByRole("button", { name: /back/i }));
    expect(dialog("Your cart")).toBeInTheDocument();
  });
});
