"use client";

import { useState } from "react";
import { useMarketplace } from "../MarketplaceContext";
import { Order } from "../lib/store";
import { formatPrice } from "../lib/money";
import Modal from "../comps/Modal";
import Field from "../comps/Field";

type CheckoutStep = "cart" | "details" | "confirmation";

export default function CartModal({ onClose }: { onClose: () => void }) {
  const { cart, cartTotal, adjustCartQuantity, placeOrder } = useMarketplace();

  const [step, setStep] = useState<CheckoutStep>("cart");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [error, setError] = useState("");
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  const handlePlaceOrder = () => {
    if (!customerName.trim()) { setError("Please enter your name."); return; }
    if (!/^\S+@\S+\.\S+$/.test(customerEmail.trim())) { setError("Please enter a valid email."); return; }
    setCompletedOrder(placeOrder(customerName.trim(), customerEmail.trim()));
    setStep("confirmation");
  };

  const label = step === "cart" ? "Your cart" : step === "details" ? "Your details" : "Order placed";

  return (
    <Modal onClose={onClose} label={label} className="modal--cart">
      {step !== "confirmation" && (
        <div className="checkout-steps">
          <span className={`checkout-step ${step === "cart" ? "checkout-step--active" : "checkout-step--done"}`}>1. Cart</span>
          <span className="checkout-step-divider" aria-hidden="true">→</span>
          <span className={`checkout-step ${step === "details" ? "checkout-step--active" : ""}`}>2. Details</span>
        </div>
      )}

      {step === "cart" && (
        <>
          <h2 className="modal__title">Your cart</h2>
          {cart.length === 0 ? (
            <p className="cart__empty">No items in your cart yet.</p>
          ) : (
            <>
              <div className="cart__list">
                {cart.map(({ item, quantity }) => (
                  <div className="cart__row" key={item.id}>
                    <span className="cart__emoji" aria-hidden="true">{item.emoji}</span>
                    <div className="cart__info">
                      <p className="cart__name">{item.name}</p>
                      <p className="cart__meta">Qty: {quantity} &middot; {formatPrice(item.price)} each</p>
                    </div>
                    <div className="cart__qty-controls">
                      <button type="button" className="cart__qty-btn" onClick={() => adjustCartQuantity(item.id, -1)} aria-label={`Remove one ${item.name}`}>−</button>
                      <span className="cart__qty">{quantity}</span>
                      <button type="button" className="cart__qty-btn" onClick={() => adjustCartQuantity(item.id, 1)} disabled={item.stock === 0} aria-label={`Add one ${item.name}`}>+</button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="cart__footer">
                <span className="cart__total-label">Total</span>
                <span className="cart__total">{formatPrice(cartTotal)}</span>
              </div>
              <button type="button" className="checkout-btn" onClick={() => setStep("details")}>Proceed to checkout →</button>
            </>
          )}
        </>
      )}

      {step === "details" && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handlePlaceOrder();
          }}
          noValidate
        >
          <h2 className="modal__title">Your details</h2>
          <div className="checkout-form">
            <Field label="Full name" className="checkout-form__field">
              {(id) => <input id={id} type="text" placeholder="Jane Smith" autoComplete="name" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />}
            </Field>
            <Field label="Email address" className="checkout-form__field">
              {(id) => <input id={id} type="email" placeholder="jane@example.com" autoComplete="email" value={customerEmail} onChange={(e) => setCustomerEmail(e.target.value)} />}
            </Field>
            {error && <p className="checkout-form__error" role="alert">{error}</p>}
            <div className="checkout-form__summary">
              <span>Order total</span>
              <strong>{formatPrice(cartTotal)}</strong>
            </div>
          </div>
          <div className="checkout-form__actions">
            <button type="button" className="checkout-back-btn" onClick={() => { setStep("cart"); setError(""); }}>← Back</button>
            <button type="submit" className="checkout-btn">Place order</button>
          </div>
        </form>
      )}

      {step === "confirmation" && completedOrder && (
        <div className="order-confirmation">
          <div className="order-confirmation__icon" aria-hidden="true">✓</div>
          <h2 className="order-confirmation__title">Order placed!</h2>
          <p className="order-confirmation__sub">Thanks, {completedOrder.customerName}. Your order has been received.</p>
          <div className="order-confirmation__card">
            <div className="order-confirmation__row"><span>Order ID</span><strong>{completedOrder.id}</strong></div>
            <div className="order-confirmation__row"><span>Email</span><strong>{completedOrder.customerEmail}</strong></div>
            <div className="order-confirmation__row"><span>Items</span><strong>{completedOrder.items.length}</strong></div>
            <div className="order-confirmation__row"><span>Total</span><strong>{formatPrice(completedOrder.total)}</strong></div>
          </div>
          <div className="order-confirmation__items">
            {completedOrder.items.map((item, i) => (
              <div key={i} className="order-confirmation__item">
                <span>{item.name}</span>
                <span>×{item.quantity} · {formatPrice(item.price)}</span>
              </div>
            ))}
          </div>
          <button type="button" className="checkout-btn" onClick={onClose}>Continue shopping</button>
        </div>
      )}
    </Modal>
  );
}
