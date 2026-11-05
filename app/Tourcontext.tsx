"use client";

import { createContext, useContext, useState, ReactNode, useCallback } from "react";

export type TourPlacement = "bottom" | "bottom-left" | "bottom-right" | "top" | "top-left" | "top-right" | "left" | "right" | "center";
export type TourPage = "login" | "dashboard" | "admin-dashboard" | "admin-vendors" | "admin-orders";

export interface TourStep {
  page: TourPage;
  elementId: string | null;
  title: string;
  desc: string;
  placement: TourPlacement;
}

export const TOUR_STEPS: TourStep[] = [
  // ── Login ──
  {
    page: "login",
    elementId: null,
    title: "Welcome to Your Marketplace",
    desc: "This is a full-stack MVP showcase. It includes a customer-facing marketplace, a shopping cart with checkout, and a full admin back-office with inventory management, vendor CRM, and order tracking.",
    placement: "center",
  },
  {
    page: "login",
    elementId: "login-form",
    title: "Logging in",
    desc: "Enter your credentials to access the marketplace. Once logged in you'll land on the main shop where you can browse and purchase items.",
    placement: "bottom",
  },

  // ── Dashboard ──
  {
    page: "dashboard",
    elementId: "tour-header",
    title: "Site header",
    desc: "The header appears on every page. Click \"Your Market Place\" at any time to return to the shop from wherever you are in the app.",
    placement: "bottom",
  },
  {
    page: "dashboard",
    elementId: "tour-admin-btn",
    title: "Admin dashboard",
    desc: "Click here to enter the admin area where you can manage inventory, vendors, and view placed orders.",
    placement: "bottom-left",
  },
  {
    page: "dashboard",
    elementId: "tour-cart-btn",
    title: "Cart button",
    desc: "Your cart lives here. The number updates as you add items. Click to open the cart and proceed to checkout.",
    placement: "bottom-left",
  },
  {
    page: "dashboard",
    elementId: "tour-category-filters",
    title: "Category filters",
    desc: "Filter the product grid by category. Select multiple at once — selecting none shows everything.",
    placement: "bottom",
  },
  {
    page: "dashboard",
    elementId: "tour-inventory-grid",
    title: "Product grid",
    desc: "All available items are shown here. Click any card to open a detail view where you can read more and add it to your cart.",
    placement: "top",
  },
  {
    page: "dashboard",
    elementId: null,
    title: "Item detail & add to cart",
    desc: "Clicking a product opens a modal showing category, price, stock level, and condition. Hit \"Add to cart\" to add it — stock decrements live across the whole app.",
    placement: "center",
  },
  {
    page: "dashboard",
    elementId: null,
    title: "Cart & checkout",
    desc: "The cart lets you adjust quantities with + / − controls. Hit \"Proceed to checkout\", enter your name and email, then place the order. A confirmation screen shows your order ID and full summary.",
    placement: "center",
  },

  // ── Admin — Dashboard tab ──
  {
    page: "admin-dashboard",
    elementId: "tour-admin-tabs",
    title: "Admin tabs",
    desc: "The admin area has three sections — Admin Dashboard for inventory management, Vendor Info for supplier CRM, and Orders to see everything placed this session.",
    placement: "bottom",
  },
  {
    page: "admin-dashboard",
    elementId: "tour-stat-cards",
    title: "Stat cards",
    desc: "Live stats from your inventory: total items, categories, total stock units, and a configurable low stock alert. Edit the limit number to change the threshold.",
    placement: "bottom",
  },
  {
    page: "admin-dashboard",
    elementId: "tour-inventory-table",
    title: "Inventory list",
    desc: "Every item appears here. Use the search bar to filter by name or category. Click any row to open the item detail.",
    placement: "top",
  },
  {
    page: "admin-dashboard",
    elementId: "tour-add-item-btn",
    title: "Adding items",
    desc: "Click \"+ Add item\" to open the add form. Fill in the name, category, price, stock, badge, pick an emoji and card colour, then assign it to a vendor with pricing.",
    placement: "bottom-left",
  },
  {
    page: "admin-dashboard",
    elementId: null,
    title: "Editing & deleting items",
    desc: "Click any inventory row to open it. You'll find an \"Edit item\" button to update any field inline, and a \"Delete\" button with a confirmation step to permanently remove the item.",
    placement: "center",
  },

  // ── Admin — Vendor tab ──
  {
    page: "admin-vendors",
    elementId: "tour-vendor-list",
    title: "Vendor list",
    desc: "Each vendor shows their company name, contact, and the items they supply as pills. Click any row to open the vendor detail.",
    placement: "top",
  },
  {
    page: "admin-vendors",
    elementId: "tour-add-vendor-btn",
    title: "Adding vendors",
    desc: "Click \"+ Add vendor\" to register a new supplier with company name, contact name, email, and phone. Items are assigned to vendors when adding inventory.",
    placement: "bottom-left",
  },
  {
    page: "admin-vendors",
    elementId: null,
    title: "Vendor detail & email",
    desc: "Opening a vendor shows their contact info and items supplied with both vendor and resell prices. Select items, customise the email template, and hit \"Send email\" to contact them directly for restocking.",
    placement: "center",
  },
  {
    page: "admin-vendors",
    elementId: null,
    title: "Editing vendors",
    desc: "Inside the vendor modal, click \"Edit\" to update company name, contact details, or adjust vendor and resell prices per item. You can also remove items from a vendor's list from here.",
    placement: "center",
  },

  // ── Admin — Orders tab ──
  {
    page: "admin-orders",
    elementId: "tour-orders-list",
    title: "Orders",
    desc: "Every order placed during the session appears here with the customer name, email, timestamp, items purchased, and total value. Orders persist as long as the page stays open.",
    placement: "top",
  },
];

interface TourContextType {
  active: boolean;
  stepIndex: number;
  startTour: () => void;
  endTour: () => void;
  nextStep: (navigateFn: (page: TourPage, adminTab?: string) => void) => void;
  prevStep: (navigateFn: (page: TourPage, adminTab?: string) => void) => void;
  currentStep: TourStep | null;
  totalSteps: number;
}

const TourContext = createContext<TourContextType | null>(null);

function pageForStep(step: TourStep): { page: TourPage; adminTab?: string } {
  if (step.page === "admin-dashboard") return { page: "admin-dashboard", adminTab: "dashboard" };
  if (step.page === "admin-vendors")   return { page: "admin-vendors",   adminTab: "vendors"   };
  if (step.page === "admin-orders")    return { page: "admin-orders",    adminTab: "orders"    };
  return { page: step.page };
}

export function TourProvider({ children }: { children: ReactNode }) {
  const [active, setActive] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);

  const startTour = useCallback(() => { setStepIndex(0); setActive(true); }, []);
  const endTour   = useCallback(() => setActive(false), []);

  const nextStep = useCallback((navigateFn: (page: TourPage, adminTab?: string) => void) => {
    setStepIndex((prev) => {
      const next = prev + 1;
      if (next >= TOUR_STEPS.length) { setActive(false); return prev; }
      const { page, adminTab } = pageForStep(TOUR_STEPS[next]);
      navigateFn(page, adminTab);
      return next;
    });
  }, []);

  const prevStep = useCallback((navigateFn: (page: TourPage, adminTab?: string) => void) => {
    setStepIndex((prev) => {
      const next = Math.max(0, prev - 1);
      const { page, adminTab } = pageForStep(TOUR_STEPS[next]);
      navigateFn(page, adminTab);
      return next;
    });
  }, []);

  const currentStep = active ? TOUR_STEPS[stepIndex] : null;

  return (
    <TourContext.Provider value={{ active, stepIndex, startTour, endTour, nextStep, prevStep, currentStep, totalSteps: TOUR_STEPS.length }}>
      {children}
    </TourContext.Provider>
  );
}

export function useTour() {
  const ctx = useContext(TourContext);
  if (!ctx) throw new Error("useTour must be used inside TourProvider");
  return ctx;
}