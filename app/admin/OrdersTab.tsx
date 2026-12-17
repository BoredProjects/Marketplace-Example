"use client";

import { useMarketplace } from "../MarketplaceContext";
import { formatPrice } from "../lib/money";

export default function OrdersTab() {
  const { orders } = useMarketplace();

  return (
    <section className="admin-table-card" id="tour-orders-list" aria-labelledby="orders-heading">
      <div className="admin-table-header">
        <h2 className="admin-table-title" id="orders-heading">Orders</h2>
        <p className="admin-table-subtitle">{orders.length} order{orders.length !== 1 ? "s" : ""} placed</p>
      </div>
      {orders.length === 0 ? (
        <p className="admin-no-results admin-no-results--roomy">No orders placed yet. Add something to the cart in the shop and check out.</p>
      ) : (
        <div className="admin-item-list">
          {orders.map((order) => (
            <div key={order.id} className="admin-item-row order-row">
              <div className="admin-item-row__info">
                <p className="admin-item-row__name">{order.customerName}</p>
                <p className="admin-item-row__meta">
                  {order.customerEmail} · <time dateTime={order.placedAt}>{new Date(order.placedAt).toLocaleString()}</time>
                </p>
              </div>
              <div className="order-row__right">
                <div className="order-row__items">
                  {order.items.map((item, i) => (
                    <span key={i} className="vendor-item-chip">{item.name} ×{item.quantity}</span>
                  ))}
                </div>
                <p className="order-row__total">{formatPrice(order.total)}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
