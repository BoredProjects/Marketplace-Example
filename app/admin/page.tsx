"use client";

import { Suspense, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import "../stylesheets/Admin.css";
import { useRoutes } from "../router";
import { useMarketplace } from "../MarketplaceContext";
import Header from "../comps/Header";
import InventoryTab from "./InventoryTab";
import VendorsTab from "./VendorsTab";
import OrdersTab from "./OrdersTab";

export type AdminTab = "inventory" | "vendors" | "orders";
const TABS: { id: AdminTab; label: string }[] = [
  { id: "inventory", label: "Admin Dashboard" },
  { id: "vendors", label: "Vendor Info" },
  { id: "orders", label: "Orders" },
];

function isAdminTab(value: string | null): value is AdminTab {
  return TABS.some((t) => t.id === value);
}

export default function AdminPage() {
  // useSearchParams needs a Suspense boundary so the page can still be prerendered.
  return (
    <Suspense>
      <AdminDashboard />
    </Suspense>
  );
}

function AdminDashboard() {
  const { goToDashboard } = useRoutes();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { orders, resetDemo } = useMarketplace();

  // The active tab lives in the URL (/admin?tab=vendors) so it can be linked to,
  // survives a refresh, and lets the guided tour switch tabs.
  const tabParam = searchParams.get("tab");
  const activeTab: AdminTab = isAdminTab(tabParam) ? tabParam : "inventory";
  const setActiveTab = (tab: AdminTab) => router.replace(`${pathname}?tab=${tab}`, { scroll: false });

  // Kept here rather than in the tabs so they survive switching tabs.
  const [lowStockLimit, setLowStockLimit] = useState(10);
  const [templates, setTemplates] = useState<Record<number, string>>({});

  const handleReset = () => {
    if (window.confirm("Reset the demo? This restores the original inventory and vendors and clears the cart and orders.")) {
      resetDemo();
    }
  };

  return (
    <div className="admin">
      <Header
        tag="Admin View"
        actions={
          <>
            <button type="button" className="admin-header__btn admin-header__btn--quiet" onClick={handleReset}>Reset demo data</button>
            <button type="button" className="admin-header__btn" onClick={goToDashboard}>← Back to Marketplace</button>
          </>
        }
      />

      <main className="admin-main">
        <div className="admin-tabs" id="tour-admin-tabs" role="tablist" aria-label="Admin sections">
          {TABS.map((tab) => (
            <button
              type="button"
              key={tab.id}
              role="tab"
              aria-selected={activeTab === tab.id}
              className={`admin-tab ${activeTab === tab.id ? "admin-tab--active" : ""}`}
              onClick={() => setActiveTab(tab.id)}
            >
              {tab.label}
              {tab.id === "orders" && orders.length > 0 && <span className="orders-badge">{orders.length}</span>}
            </button>
          ))}
        </div>

        <div role="tabpanel">
          {activeTab === "inventory" && <InventoryTab lowStockLimit={lowStockLimit} onLowStockLimitChange={setLowStockLimit} />}
          {activeTab === "vendors" && (
            <VendorsTab templates={templates} onTemplateChange={(id, text) => setTemplates((prev) => ({ ...prev, [id]: text }))} />
          )}
          {activeTab === "orders" && <OrdersTab />}
        </div>
      </main>
    </div>
  );
}
