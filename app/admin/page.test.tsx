import { screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { currentUrl, navigateTo } from "../../tests/navigation";
import { dialog, renderApp, savedState, seedState } from "../../tests/render";
import { initialInventory } from "../inventory";
import { initialDemoState } from "../lib/store";
import AdminPage from "./page";

const openAdmin = (tab?: string) => {
  navigateTo(tab ? `/admin?tab=${tab}` : "/admin");
  return renderApp(<AdminPage />);
};
const inventoryList = () => within(screen.getByRole("region", { name: "Inventory" }));
const vendorList = () => within(screen.getByRole("region", { name: "Vendors" }));
const stat = (label: string) => screen.getByText(label).closest(".stat-card")!;

const order = {
  id: "ORD-1", placedAt: "2026-01-02T03:04:05.000Z", customerName: "Jane", customerEmail: "jane@example.com",
  items: [{ name: "Desk Lamp", quantity: 2, price: 45 }], total: 90,
};

describe("admin page", () => {
  it("opens on the inventory tab, also for an unknown tab in the URL", () => {
    openAdmin("nonsense");
    expect(screen.getByRole("tab", { name: "Admin Dashboard" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("region", { name: "Inventory" })).toBeInTheDocument();
  });

  it("keeps the active tab in the URL", async () => {
    const { user } = openAdmin();
    await user.click(screen.getByRole("tab", { name: "Vendor Info" }));
    expect(currentUrl()).toBe("/admin?tab=vendors");
    expect(screen.getByRole("region", { name: "Vendors" })).toBeInTheDocument();
  });

  it("goes back to the shop", async () => {
    const { user } = openAdmin();
    await user.click(screen.getByRole("button", { name: /back to marketplace/i }));
    expect(currentUrl()).toBe("/dashboard");
  });

  it("resets the demo only after confirmation", async () => {
    seedState({ orders: [order] });
    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    const { user } = openAdmin("orders");
    const reset = screen.getByRole("button", { name: "Reset demo data" });
    await user.click(reset);
    expect(savedState().orders).toHaveLength(1);

    confirm.mockReturnValue(true);
    await user.click(reset);
    expect(savedState()).toEqual(initialDemoState);
  });
});

describe("orders tab", () => {
  it("says so when there are no orders", () => {
    openAdmin("orders");
    expect(screen.getByText("0 orders placed")).toBeInTheDocument();
    expect(screen.getByText(/No orders placed yet/)).toBeInTheDocument();
  });

  it("lists orders and counts them on the tab", () => {
    seedState({ orders: [order] });
    openAdmin("orders");
    const list = screen.getByRole("region", { name: "Orders" });
    for (const text of ["1 order placed", "Jane", "jane@example.com", "Desk Lamp ×2", "$90.00"]) {
      expect(list).toHaveTextContent(text);
    }
    expect(screen.getByRole("tab", { name: /Orders/ })).toHaveTextContent("1");
  });
});

describe("inventory tab", () => {
  it("shows totals, and the low stock count follows the limit", async () => {
    const { user } = openAdmin();
    expect(stat("Total Items")).toHaveTextContent("21");
    expect(stat("Total Stock")).toHaveTextContent(String(initialInventory.reduce((n, i) => n + i.stock, 0)));

    await user.clear(screen.getByLabelText("Limit"));
    await user.type(screen.getByLabelText("Limit"), "3");
    expect(stat("Low Stock Items")).toHaveTextContent("Standing Desk");
    expect(stat("Low Stock Items").querySelector(".stat-card__value")).toHaveTextContent(/^1$/);
  });

  it("searches by name or category", async () => {
    const { user } = openAdmin();
    const search = screen.getByRole("searchbox");
    await user.type(search, "LIGHTING");
    expect(inventoryList().getByText("Desk Lamp")).toBeInTheDocument();
    expect(inventoryList().queryByText("Bookshelf")).not.toBeInTheDocument();
    await user.clear(search);
    await user.type(search, "zzz");
    expect(inventoryList().getByText(/No items match/)).toHaveTextContent("zzz");
  });

  it("adds an item, linked to its vendor", async () => {
    const { user } = openAdmin();
    await user.click(screen.getByRole("button", { name: "+ Add item" }));
    const form = within(dialog("Add new item"));
    const submit = form.getByRole("button", { name: "Add item" });

    await user.click(submit);
    expect(form.getByRole("alert")).toHaveTextContent("required fields");
    await user.type(form.getByLabelText("Name *"), "Rug");
    await user.selectOptions(form.getByLabelText("Category *"), "Home");
    await user.type(form.getByLabelText("Price *"), "80");
    await user.type(form.getByLabelText("Stock *"), "4");
    await user.selectOptions(form.getByLabelText("Badge"), "Sale");
    await user.click(form.getByRole("button", { name: "💡" }));
    await user.click(submit);
    expect(form.getByRole("alert")).toHaveTextContent("select a vendor");
    await user.selectOptions(form.getByLabelText("Vendor *"), "HomeGoods Co");
    await user.click(submit);
    expect(form.getByRole("alert")).toHaveTextContent("Vendor price");
    await user.type(form.getByLabelText("Vendor price *"), "30");
    await user.click(submit);

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(inventoryList().getByText("Rug")).toBeInTheDocument();
    expect(savedState().inventory.at(-1)).toMatchObject({ id: 22, name: "Rug", price: 80, stock: 4, badge: "Sale", emoji: "💡" });
    expect(savedState().vendors.find((v) => v.name === "HomeGoods Co")!.items.at(-1))
      .toEqual({ itemId: 22, itemName: "Rug", vendorPrice: 30, resellPrice: 80 });
  });

  it("edits an item, and cancelling discards the changes", async () => {
    const { user } = openAdmin();
    await user.click(inventoryList().getByText("Bookshelf"));

    await user.click(screen.getByRole("button", { name: "Edit item" }));
    await user.type(screen.getByLabelText("Name *"), " XL");
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    await user.click(screen.getByRole("button", { name: "Edit item" }));
    expect(screen.getByLabelText("Name *")).toHaveValue("Bookshelf");

    const price = screen.getByLabelText("Price *");
    await user.clear(price);
    await user.type(price, "abc");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Price must be a number");
    await user.clear(price);
    await user.type(price, "150");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(dialog("Bookshelf")).toHaveTextContent("$150.00");
    expect(savedState().inventory.find((i) => i.id === 13)!.price).toBe(150);
  });

  it("deletes an item only after confirmation", async () => {
    const { user } = openAdmin();
    await user.click(inventoryList().getByText("Bookshelf"));
    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(screen.getByRole("button", { name: "Cancel" }));
    expect(inventoryList().getByText("Bookshelf")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Delete" }));
    await user.click(screen.getByRole("button", { name: "Yes, delete" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(inventoryList().queryByText("Bookshelf")).not.toBeInTheDocument();
  });
});

describe("vendors tab", () => {
  const openVendor = async (name = "TechDistro Inc") => {
    const { user } = openAdmin("vendors");
    await user.click(vendorList().getByText(name));
    return user;
  };

  it("adds a vendor once every field is filled in", async () => {
    const { user } = openAdmin("vendors");
    await user.click(screen.getByRole("button", { name: "+ Add vendor" }));
    const form = within(dialog("Add new vendor"));
    await user.type(form.getByLabelText("Company name *"), "New Co");
    await user.type(form.getByLabelText("Contact name *"), "Bo");
    await user.type(form.getByLabelText("Contact email *"), "bo@example.com");
    await user.click(form.getByRole("button", { name: "Add vendor" }));
    expect(form.getByRole("alert")).toHaveTextContent("fill in all fields");
    await user.type(form.getByLabelText("Phone *"), "555");
    await user.click(form.getByRole("button", { name: "Add vendor" }));

    expect(vendorList().getByText("New Co")).toBeInTheDocument();
    expect(savedState().vendors.at(-1)).toEqual({ id: 8, name: "New Co", contactName: "Bo", contactEmail: "bo@example.com", phone: "555", items: [] });
  });

  it("opens an email to the vendor about the selected items", async () => {
    const open = vi.spyOn(window, "open").mockReturnValue(null);
    const user = await openVendor();
    await user.click(screen.getByRole("checkbox", { name: /Laptop Stand/ }));
    await user.click(screen.getByRole("checkbox", { name: /USB-C Hub/ }));
    await user.type(screen.getByLabelText("Preview, editable"), " PS: thanks & bye");
    await user.click(screen.getByRole("button", { name: /send email/i }));

    const url = new URL(open.mock.calls[0][0] as string);
    expect(url.protocol + url.pathname).toBe("mailto:email@email.com");
    expect(url.searchParams.get("subject")).toBe("Stock Enquiry - TechDistro Inc");
    expect(url.searchParams.get("body")).toContain("low on stock for Laptop Stand's and USB-C Hub's");
    expect(url.searchParams.get("body")).toContain("PS: thanks & bye");
  });

  it("remembers an edited template per vendor", async () => {
    const user = await openVendor();
    await user.clear(screen.getByLabelText("Email template"));
    await user.type(screen.getByLabelText("Email template"), "Hello");
    await user.click(screen.getByRole("button", { name: "Save & Close" }));

    await user.click(vendorList().getByText("HomeGoods Co"));
    expect(screen.getByLabelText<HTMLTextAreaElement>("Email template").value).toMatch(/^Hi,/);
    await user.keyboard("{Escape}");
    await user.click(vendorList().getByText("TechDistro Inc"));
    expect(screen.getByLabelText("Email template")).toHaveValue("Hello");
  });

  it("edits a vendor's details, prices and items", async () => {
    const user = await openVendor();
    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.type(screen.getByLabelText("Company name *"), " Ltd");
    await user.click(screen.getByRole("button", { name: "Remove USB-C Hub from this vendor" }));
    const price = screen.getByLabelText("Laptop Stand vendor price");
    await user.clear(price);
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Prices must be numbers");
    await user.type(price, "25.5");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    expect(dialog("TechDistro Inc Ltd")).toHaveTextContent("$25.50");
    const vendor = savedState().vendors.find((v) => v.id === 2)!;
    expect(vendor.items.map((i) => [i.itemName, i.vendorPrice])).toEqual([["Laptop Stand", 25.5], ["Mechanical Keyboard", 55]]);
  });

  it.each(["Company name *", "Contact name *", "Contact email *", "Phone *"])("doesn't let an edit blank out %s", async (field) => {
    const user = await openVendor();
    await user.click(screen.getByRole("button", { name: "Edit" }));
    await user.clear(screen.getByLabelText(field));
    await user.type(screen.getByLabelText(field), "  ");
    await user.click(screen.getByRole("button", { name: "Save changes" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Please fill in all fields.");
    expect(savedState()).toBeNull(); // nothing was saved
  });
});
