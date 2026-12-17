"use client";

import { useState } from "react";
import { badgeClass } from "../inventory";
import { useMarketplace } from "../MarketplaceContext";
import { formatPrice } from "../lib/money";
import { clickable } from "../comps/clickable";
import AddItemModal from "./AddItemModal";
import ItemModal from "./ItemModal";

interface InventoryTabProps {
  lowStockLimit: number;
  onLowStockLimitChange: (limit: number) => void;
}

export default function InventoryTab({ lowStockLimit, onLowStockLimitChange }: InventoryTabProps) {
  const { inventory } = useMarketplace();
  const [limitInput, setLimitInput] = useState(String(lowStockLimit));
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [showAddItem, setShowAddItem] = useState(false);

  const selectedItem = inventory.find((i) => i.id === selectedItemId) ?? null;
  const categories = Array.from(new Set(inventory.map((i) => i.category))).sort();
  const totalStock = inventory.reduce((sum, i) => sum + i.stock, 0);
  const lowStockItems = inventory.filter((i) => i.stock <= lowStockLimit);

  const term = searchTerm.toLowerCase();
  const filteredItems = inventory.filter((i) =>
    i.name.toLowerCase().includes(term) || i.category.toLowerCase().includes(term)
  );

  const handleLimitChange = (val: string) => {
    setLimitInput(val);
    const parsed = parseInt(val);
    if (!isNaN(parsed) && parsed >= 0) onLowStockLimitChange(parsed);
  };

  return (
    <>
      <div className="admin-stats" id="tour-stat-cards">
        <div className="stat-card">
          <p className="stat-card__label">Total Items</p>
          <p className="stat-card__value">{inventory.length}</p>
        </div>
        <div className="stat-card">
          <p className="stat-card__label">Categories</p>
          <p className="stat-card__value">{categories.length}</p>
        </div>
        <div className="stat-card">
          <p className="stat-card__label">Total Stock</p>
          <p className="stat-card__value">{totalStock}</p>
        </div>
        <div className="stat-card stat-card--low">
          <div className="stat-card__top">
            <p className="stat-card__label">Low Stock Items</p>
            <div className="low-stock-limit">
              <label className="low-stock-limit__label" htmlFor="low-stock-limit">Limit</label>
              <input id="low-stock-limit" className="low-stock-limit__input" type="number" min="0" value={limitInput} onChange={(e) => handleLimitChange(e.target.value)} />
            </div>
          </div>
          <p className={`stat-card__value ${lowStockItems.length > 0 ? "stat-card__value--warn" : ""}`}>{lowStockItems.length}</p>
          {lowStockItems.length > 0 && <p className="stat-card__sub">{lowStockItems.map((i) => i.name).join(", ")}</p>}
        </div>
      </div>

      <section className="admin-table-card" id="tour-inventory-table" aria-labelledby="inventory-heading">
        <div className="admin-table-header">
          <h2 className="admin-table-title" id="inventory-heading">Inventory</h2>
          <div className="admin-table-header__right">
            <input
              className="admin-search"
              type="search"
              aria-label="Search inventory"
              placeholder="Search by name or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button type="button" id="tour-add-item-btn" className="admin-add-btn" onClick={() => setShowAddItem(true)}>+ Add item</button>
          </div>
        </div>
        <div className="admin-item-list">
          {filteredItems.length === 0 ? (
            <p className="admin-no-results">No items match &ldquo;{searchTerm}&rdquo;</p>
          ) : filteredItems.map((item) => {
            const low = item.stock <= lowStockLimit;
            return (
              <div key={item.id} className={`admin-item-row ${low ? "admin-item-row--low" : ""}`} {...clickable(() => setSelectedItemId(item.id))}>
                <div className="admin-item-row__emoji" style={{ background: item.bg }} aria-hidden="true">{item.emoji}</div>
                <div className="admin-item-row__info">
                  <p className="admin-item-row__name">{item.name}</p>
                  <p className="admin-item-row__meta">{item.category}</p>
                </div>
                <div className="admin-item-row__right">
                  <span className={`badge ${badgeClass[item.badge]}`}>{item.badge}</span>
                  <p className="admin-item-row__price">{formatPrice(item.price)}</p>
                  <p className={`admin-item-row__stock ${low ? "admin-item-row__stock--low" : ""}`}>{item.stock} left</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {showAddItem && <AddItemModal categories={categories} onClose={() => setShowAddItem(false)} />}
      {selectedItem && <ItemModal key={selectedItem.id} item={selectedItem} categories={categories} onClose={() => setSelectedItemId(null)} />}
    </>
  );
}
