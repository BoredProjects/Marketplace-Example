"use client";

import { useState } from "react";
import "../stylesheets/Dashboard.css";
import { useRoutes } from "../router";
import { Item, badgeClass } from "../inventory";
import { useCart, Order } from "../CartContext";
import Header from "../comps/Header";

type CheckoutStep = "cart" | "details" | "confirmation";

export default function Dashboard() {
  const { goToAdmin } = useRoutes();
  const { cart, inventory, addToCart, adjustCartQuantity, cartCount, cartTotal, placeOrder } = useCart();

  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>("cart");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [detailsError, setDetailsError] = useState("");
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const categories = Array.from(new Set(inventory.map((i) => i.category))).sort();

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const filteredInventory = selectedCategories.length === 0
    ? inventory
    : inventory.filter((i) => selectedCategories.includes(i.category));

  const openCart = () => {
    setCheckoutStep("cart");
    setDetailsError("");
    setShowCart(true);
  };

  const closeCart = () => {
    setShowCart(false);
    setCheckoutStep("cart");
    setDetailsError("");
  };

  const handleProceedToDetails = () => {
    if (cart.length === 0) return;
    setCheckoutStep("details");
  };

  const handlePlaceOrder = () => {
    if (!customerName.trim()) { setDetailsError("Please enter your name."); return; }
    if (!customerEmail.trim() || !customerEmail.includes("@")) { setDetailsError("Please enter a valid email."); return; }
    const order = placeOrder(customerName.trim(), customerEmail.trim());
    setCompletedOrder(order);
    setCheckoutStep("confirmation");
    setCustomerName("");
    setCustomerEmail("");
    setDetailsError("");
  };

  const handleDone = () => {
    setShowCart(false);
    setCheckoutStep("cart");
    setCompletedOrder(null);
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <Header
        actions={
          <>
            <button id="tour-admin-btn" className="admin-btn" onClick={goToAdmin}>Admin Dashboard</button>
            <button id="tour-cart-btn" className="cart-btn" onClick={openCart}>View Cart ({cartCount})</button>
          </>
        }
      />

      {/* Main content */}
      <main className="dashboard-main">
        <div className="section-bar" id="tour-category-filters">
          <p className="dashboard-section-label">Browse inventory</p>
          <div className="category-filters">
            {categories.map((cat) => (
              <button
                key={cat}
                className={`category-pill${selectedCategories.includes(cat) ? " category-pill--active" : ""}`}
                onClick={() => toggleCategory(cat)}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="inventory-grid" id="tour-inventory-grid">
          {filteredInventory.map((item) => (
            <div className="item-card" key={item.id} onClick={() => setSelectedItem(item)}>
              <div className="item-card__img" style={{ background: item.bg }}>{item.emoji}</div>
              <div className="item-card__body">
                <p className="item-card__title">{item.name}</p>
                <p className="item-card__meta">
                  {item.category} &middot; {item.stock > 0 ? `${item.stock} left` : "Out of stock"}
                </p>
                <div className="item-card__footer">
                  <span className="item-card__price">{item.price}</span>
                  <span className={`badge ${badgeClass[item.badge]}`}>{item.badge}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>

      {/* Item Modal */}
      {selectedItem && (
        <div className="modal-overlay" onClick={() => setSelectedItem(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal__close" onClick={() => setSelectedItem(null)}>✕</button>
            <div className="modal__img" style={{ background: selectedItem.bg }}>{selectedItem.emoji}</div>
            <div className="modal__body">
              <div className="modal__header">
                <h2 className="modal__title">{selectedItem.name}</h2>
                <span className={`badge ${badgeClass[selectedItem.badge]}`}>{selectedItem.badge}</span>
              </div>
              <table className="modal__props">
                <tbody>
                  <tr><td className="modal__prop-label">Category</td><td className="modal__prop-value">{selectedItem.category}</td></tr>
                  <tr><td className="modal__prop-label">Price</td><td className="modal__prop-value">{selectedItem.price}</td></tr>
                  <tr><td className="modal__prop-label">Stock</td><td className="modal__prop-value">{selectedItem.stock > 0 ? `${selectedItem.stock} left` : "Out of stock"}</td></tr>
                  <tr><td className="modal__prop-label">Condition</td><td className="modal__prop-value">{selectedItem.badge}</td></tr>
                </tbody>
              </table>
              <button
                className="modal__add-btn"
                onClick={() => { addToCart(selectedItem); setSelectedItem((prev) => prev ? { ...prev, stock: prev.stock - 1 } : null); }}
                disabled={selectedItem.stock === 0}
              >
                {selectedItem.stock === 0 ? "Out of stock" : "Add to cart"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cart / Checkout Modal */}
      {showCart && (
        <div className="modal-overlay" onClick={closeCart}>
          <div className="modal modal--cart" onClick={(e) => e.stopPropagation()}>
            <button className="modal__close" onClick={closeCart}>✕</button>

            {/* ── Step indicator ── */}
            {checkoutStep !== "confirmation" && (
              <div className="checkout-steps">
                <span className={`checkout-step ${checkoutStep === "cart" ? "checkout-step--active" : "checkout-step--done"}`}>1. Cart</span>
                <span className="checkout-step-divider">→</span>
                <span className={`checkout-step ${checkoutStep === "details" ? "checkout-step--active" : ""}`}>2. Details</span>
              </div>
            )}

            {/* ── Step 1: Cart ── */}
            {checkoutStep === "cart" && (
              <>
                <h2 className="modal__title">Your cart</h2>
                {cart.length === 0 ? (
                  <p className="cart__empty">No items in your cart yet.</p>
                ) : (
                  <>
                    <div className="cart__list">
                      {cart.map((entry) => (
                        <div className="cart__row" key={entry.item.id}>
                          <span className="cart__emoji">{entry.item.emoji}</span>
                          <div className="cart__info">
                            <p className="cart__name">{entry.item.name}</p>
                            <p className="cart__meta">Qty: {entry.quantity} &middot; {entry.item.price} each</p>
                          </div>
                          <div className="cart__qty-controls">
                            <button className="cart__qty-btn" onClick={() => adjustCartQuantity(entry.item.id, -1)}>−</button>
                            <span className="cart__qty">{entry.quantity}</span>
                            <button className="cart__qty-btn" onClick={() => adjustCartQuantity(entry.item.id, 1)} disabled={inventory.find((i) => i.id === entry.item.id)?.stock === 0}>+</button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="cart__footer">
                      <span className="cart__total-label">Total</span>
                      <span className="cart__total">${cartTotal.toFixed(2)}</span>
                    </div>
                    <button className="checkout-btn" onClick={handleProceedToDetails}>Proceed to checkout →</button>
                  </>
                )}
              </>
            )}

            {/* ── Step 2: Customer details ── */}
            {checkoutStep === "details" && (
              <>
                <h2 className="modal__title">Your details</h2>
                <div className="checkout-form">
                  <div className="checkout-form__field">
                    <label>Full name</label>
                    <input type="text" placeholder="Jane Smith" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
                  </div>
                  <div className="checkout-form__field">
                    <label>Email address</label>
                    <input type="email" placeholder="jane@example.com" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} />
                  </div>
                  {detailsError && <p className="checkout-form__error">{detailsError}</p>}
                  <div className="checkout-form__summary">
                    <span>Order total</span>
                    <strong>${cartTotal.toFixed(2)}</strong>
                  </div>
                </div>
                <div className="checkout-form__actions">
                  <button className="checkout-back-btn" onClick={() => setCheckoutStep("cart")}>← Back</button>
                  <button className="checkout-btn" onClick={handlePlaceOrder}>Place order</button>
                </div>
              </>
            )}

            {/* ── Step 3: Confirmation ── */}
            {checkoutStep === "confirmation" && completedOrder && (
              <div className="order-confirmation">
                <div className="order-confirmation__icon">✓</div>
                <h2 className="order-confirmation__title">Order placed!</h2>
                <p className="order-confirmation__sub">Thanks, {completedOrder.customerName}. Your order has been received.</p>
                <div className="order-confirmation__card">
                  <div className="order-confirmation__row">
                    <span>Order ID</span><strong>{completedOrder.id}</strong>
                  </div>
                  <div className="order-confirmation__row">
                    <span>Email</span><strong>{completedOrder.customerEmail}</strong>
                  </div>
                  <div className="order-confirmation__row">
                    <span>Items</span><strong>{completedOrder.items.length}</strong>
                  </div>
                  <div className="order-confirmation__row">
                    <span>Total</span><strong>${completedOrder.total.toFixed(2)}</strong>
                  </div>
                </div>
                <div className="order-confirmation__items">
                  {completedOrder.items.map((item, i) => (
                    <div key={i} className="order-confirmation__item">
                      <span>{item.name}</span>
                      <span>×{item.quantity} · {item.price}</span>
                    </div>
                  ))}
                </div>
                <button className="checkout-btn" onClick={handleDone}>Continue shopping</button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}