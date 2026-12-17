"use client";

import { useState } from "react";
import "../stylesheets/Dashboard.css";
import { useRoutes } from "../router";
import { badgeClass } from "../inventory";
import { useMarketplace } from "../MarketplaceContext";
import { formatPrice } from "../lib/money";
import Header from "../comps/Header";
import Modal from "../comps/Modal";
import { clickable } from "../comps/clickable";
import CartModal from "./CartModal";

const stockLabel = (stock: number) => (stock > 0 ? `${stock} left` : "Out of stock");

export default function Dashboard() {
  const { goToAdmin } = useRoutes();
  const { inventory, addToCart, cartCount } = useMarketplace();

  const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  // Read the open item from inventory so its stock updates live as it's added to the cart.
  const selectedItem = inventory.find((i) => i.id === selectedItemId) ?? null;
  const categories = Array.from(new Set(inventory.map((i) => i.category))).sort();

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const filteredInventory = selectedCategories.length === 0
    ? inventory
    : inventory.filter((i) => selectedCategories.includes(i.category));

  return (
    <div className="dashboard">
      <Header
        actions={
          <>
            <button type="button" id="tour-admin-btn" className="admin-btn" onClick={goToAdmin}>Admin Dashboard</button>
            <button type="button" id="tour-cart-btn" className="cart-btn" onClick={() => setShowCart(true)}>View Cart ({cartCount})</button>
          </>
        }
      />

      <main className="dashboard-main">
        <div className="section-bar" id="tour-category-filters">
          <h2 className="dashboard-section-label">Browse inventory</h2>
          <div className="category-filters" role="group" aria-label="Filter by category">
            {categories.map((cat) => (
              <button
                type="button"
                key={cat}
                className={`category-pill${selectedCategories.includes(cat) ? " category-pill--active" : ""}`}
                aria-pressed={selectedCategories.includes(cat)}
                onClick={() => toggleCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="inventory-grid" id="tour-inventory-grid">
          {filteredInventory.map((item) => (
            <div className="item-card" key={item.id} {...clickable(() => setSelectedItemId(item.id))} aria-label={`${item.name}, ${formatPrice(item.price)}`}>
              <div className="item-card__img" style={{ background: item.bg }} aria-hidden="true">{item.emoji}</div>
              <div className="item-card__body">
                <p className="item-card__title">{item.name}</p>
                <p className="item-card__meta">{item.category} &middot; {stockLabel(item.stock)}</p>
                <div className="item-card__footer">
                  <span className="item-card__price">{formatPrice(item.price)}</span>
                  <span className={`badge ${badgeClass[item.badge]}`}>{item.badge}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {selectedItem && (
        <Modal onClose={() => setSelectedItemId(null)} label={selectedItem.name}>
          <div className="modal__img" style={{ background: selectedItem.bg }} aria-hidden="true">{selectedItem.emoji}</div>
          <div className="modal__body">
            <div className="modal__header">
              <h2 className="modal__title">{selectedItem.name}</h2>
              <span className={`badge ${badgeClass[selectedItem.badge]}`}>{selectedItem.badge}</span>
            </div>
            <table className="modal__props">
              <tbody>
                <tr><td className="modal__prop-label">Category</td><td className="modal__prop-value">{selectedItem.category}</td></tr>
                <tr><td className="modal__prop-label">Price</td><td className="modal__prop-value">{formatPrice(selectedItem.price)}</td></tr>
                <tr><td className="modal__prop-label">Stock</td><td className="modal__prop-value">{stockLabel(selectedItem.stock)}</td></tr>
                <tr><td className="modal__prop-label">Condition</td><td className="modal__prop-value">{selectedItem.badge}</td></tr>
              </tbody>
            </table>
            <button
              type="button"
              className="modal__add-btn"
              onClick={() => addToCart(selectedItem.id)}
              disabled={selectedItem.stock === 0}
            >
              {selectedItem.stock === 0 ? "Out of stock" : "Add to cart"}
            </button>
          </div>
        </Modal>
      )}

      {showCart && <CartModal onClose={() => setShowCart(false)} />}
    </div>
  );
}
