"use client";

import { useState, useEffect } from "react";
import "../stylesheets/Admin.css";
import { useRoutes } from "../router";
import { useCart } from "../CartContext";
import { Item, badgeClass } from "../inventory";
import { Vendor, VendorItem } from "../vendors";
import Header from "../comps/Header";
import { pendingAdminTab, setPendingAdminTab } from "../comps/Touroverlay";

type AdminTab = "dashboard" | "vendors" | "orders";

const EMOJIS = ["📦","🪑","💻","🖥️","🎧","🪴","⌨️","🖱️","🪵","📷","🔌","🔆","📚","☕","🗒️","🗂️","🗄️","🪣","💨","💡","🧊","🛒","🖨️","📱","🔋"];
const BG_COLORS = ["#f3f4f6","#fef9ec","#eef6ff","#fef0f0","#eefaf4","#f0f4ff","#fdf4e7","#fffbea"];

const DEFAULT_TEMPLATE = "Hi,\n\nWe are running low on stock for [ITEM] and would like to place a new order. Could you please let us know availability and lead times?\n\nThank you,\nYour Marketplace";

export default function AdminDashboard() {
  const { goToDashboard } = useRoutes();
  const { inventory, vendors, orders, addInventoryItem, updateInventoryItem, deleteInventoryItem, addVendor } = useCart();

  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");

  useEffect(() => {
    if (pendingAdminTab) {
      setActiveTab(pendingAdminTab as AdminTab);
      setPendingAdminTab(null);
    }
  });

  const [lowStockLimit, setLowStockLimit] = useState(10);
  const [limitInput, setLimitInput] = useState("10");
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [editMode, setEditMode] = useState(false);
  const [editedItem, setEditedItem] = useState<Item | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // ── Vendor modal ──
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [vendorEditMode, setVendorEditMode] = useState(false);
  const [editedVendor, setEditedVendor] = useState<Vendor | null>(null);
  const [editEmail, setEditEmail] = useState("");
  const [selectedItemIds, setSelectedItemIds] = useState<number[]>([]);
  const [vendorTemplates, setVendorTemplates] = useState<Record<number, string>>({});
  const [templateSaved, setTemplateSaved] = useState(false);
  const [previewOverride, setPreviewOverride] = useState<string | null>(null);
  const [replyTo, setReplyTo] = useState("");

  // ── Add Item modal ──
  const [showAddItem, setShowAddItem] = useState(false);
  const [newItem, setNewItem] = useState({
    name: "", category: "", price: "", stock: "", badge: "New", emoji: "📦", bg: "#f3f4f6",
    vendorId: "", vendorPrice: "", resellPrice: "",
  });
  const [addItemError, setAddItemError] = useState("");

  // ── Add Vendor modal ──
  const [showAddVendor, setShowAddVendor] = useState(false);
  const [newVendor, setNewVendor] = useState({
    name: "", contactName: "", contactEmail: "", phone: "",
  });
  const [addVendorError, setAddVendorError] = useState("");

  // ── Email template logic ──
  const emailTemplate = selectedVendor
    ? (vendorTemplates[selectedVendor.id] ?? DEFAULT_TEMPLATE)
    : DEFAULT_TEMPLATE;

  const setEmailTemplate = (val: string) => {
    if (!selectedVendor) return;
    setVendorTemplates((prev) => ({ ...prev, [selectedVendor.id]: val }));
  };

  const toggleItemSelection = (itemId: number) => {
    setSelectedItemIds((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    );
    setPreviewOverride(null);
  };

  const resolvedTemplate = (() => {
    if (!selectedVendor || selectedItemIds.length === 0) return emailTemplate;
    const names = selectedVendor.items
      .filter((vi) => selectedItemIds.includes(vi.itemId))
      .map((vi) => `${vi.itemName}'s`);
    const itemLabel = names.length === 1
      ? names[0]
      : names.slice(0, -1).join(", ") + " and " + names[names.length - 1];
    return emailTemplate.replace(/\[ITEM\]/g, itemLabel);
  })();

  const previewText = previewOverride ?? resolvedTemplate;

  const handleSaveTemplate = () => {
    if (!selectedVendor) return;
    setVendorTemplates((prev) => ({ ...prev, [selectedVendor.id]: emailTemplate }));
    setTemplateSaved(true);
    setTimeout(() => setTemplateSaved(false), 2000);
  };

  const handleSendEmail = () => {
    if (!selectedVendor) return;
    const subject = `Stock Enquiry - ${selectedVendor.name}`;
    window.open(`mailto:${editEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(previewText)}`);
  };

  // ── Add Item handler ──
  const handleAddItem = () => {
    if (!newItem.name.trim() || !newItem.category.trim() || !newItem.price.trim() || !newItem.stock.trim()) {
      setAddItemError("Please fill in all required fields.");
      return;
    }
    if (!newItem.vendorId) {
      setAddItemError("Please select a vendor.");
      return;
    }
    if (!newItem.vendorPrice.trim() || !newItem.resellPrice.trim()) {
      setAddItemError("Please enter vendor price and resell price.");
      return;
    }

    const newId = Math.max(...inventory.map((i) => i.id), 0) + 1;
    const priceFormatted = newItem.price.startsWith("$") ? newItem.price : `$${newItem.price}`;
    const vendorPriceFormatted = newItem.vendorPrice.startsWith("$") ? newItem.vendorPrice : `$${newItem.vendorPrice}`;
    const resellPriceFormatted = newItem.resellPrice.startsWith("$") ? newItem.resellPrice : `$${newItem.resellPrice}`;

    const item: Item = {
      id: newId,
      name: newItem.name.trim(),
      category: newItem.category.trim(),
      stock: parseInt(newItem.stock) || 0,
      price: priceFormatted,
      badge: newItem.badge as "New" | "Sale" | "Used",
      emoji: newItem.emoji,
      bg: newItem.bg,
    };

    addInventoryItem(item);

    const vendorId = parseInt(newItem.vendorId);
    const vendorItem: VendorItem = {
      itemId: newId,
      itemName: newItem.name.trim(),
      vendorPrice: vendorPriceFormatted,
      resellPrice: resellPriceFormatted,
    };
    const updatedVendors = vendors.map((v) =>
      v.id === vendorId ? { ...v, items: [...v.items, vendorItem] } : v
    );
    updatedVendors.forEach((v) => {
      if (v.id === vendorId) addVendor({ ...v });
    });

    setShowAddItem(false);
    setNewItem({ name: "", category: "", price: "", stock: "", badge: "New", emoji: "📦", bg: "#f3f4f6", vendorId: "", vendorPrice: "", resellPrice: "" });
    setAddItemError("");
  };

  // ── Add Vendor handler ──
  const handleAddVendor = () => {
    if (!newVendor.name.trim() || !newVendor.contactName.trim() || !newVendor.contactEmail.trim() || !newVendor.phone.trim()) {
      setAddVendorError("Please fill in all fields.");
      return;
    }
    const newId = Math.max(...vendors.map((v) => v.id), 0) + 1;
    addVendor({
      id: newId,
      name: newVendor.name.trim(),
      contactName: newVendor.contactName.trim(),
      contactEmail: newVendor.contactEmail.trim(),
      phone: newVendor.phone.trim(),
      items: [],
    });
    setShowAddVendor(false);
    setNewVendor({ name: "", contactName: "", contactEmail: "", phone: "" });
    setAddVendorError("");
  };

  const totalStock    = inventory.reduce((sum, i) => sum + i.stock, 0);
  const categories    = new Set(inventory.map((i) => i.category)).size;
  const lowStockItems = inventory.filter((i) => i.stock <= lowStockLimit);

  const filteredItems = inventory.filter((i) =>
    i.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleLimitChange = (val: string) => {
    setLimitInput(val);
    const parsed = parseInt(val);
    if (!isNaN(parsed) && parsed >= 0) setLowStockLimit(parsed);
  };

  return (
    <div className="admin">
      <Header
        tag="Admin View"
        actions={
          <button className="admin-header__btn" onClick={goToDashboard}>← Back to Marketplace</button>
        }
      />

      <main className="admin-main">

        {/* Tab bar */}
        <div className="admin-tabs" id="tour-admin-tabs">
          <button className={`admin-tab ${activeTab === "dashboard" ? "admin-tab--active" : ""}`} onClick={() => setActiveTab("dashboard")}>Admin Dashboard</button>
          <button className={`admin-tab ${activeTab === "vendors" ? "admin-tab--active" : ""}`} onClick={() => setActiveTab("vendors")}>Vendor Info</button>
          <button className={`admin-tab ${activeTab === "orders" ? "admin-tab--active" : ""}`} onClick={() => setActiveTab("orders")}>
            Orders {orders.length > 0 && <span className="orders-badge">{orders.length}</span>}
          </button>
        </div>

        {/* ── Admin Dashboard tab ── */}
        {activeTab === "dashboard" && (
          <>
            <div className="admin-stats" id="tour-stat-cards">
              <div className="stat-card">
                <p className="stat-card__label">Total Items</p>
                <p className="stat-card__value">{inventory.length}</p>
              </div>
              <div className="stat-card">
                <p className="stat-card__label">Categories</p>
                <p className="stat-card__value">{categories}</p>
              </div>
              <div className="stat-card">
                <p className="stat-card__label">Total Stock</p>
                <p className="stat-card__value">{totalStock}</p>
              </div>
              <div className="stat-card stat-card--low">
                <div className="stat-card__top">
                  <p className="stat-card__label">Low Stock Items</p>
                  <div className="low-stock-limit">
                    <label className="low-stock-limit__label">Limit</label>
                    <input className="low-stock-limit__input" type="number" min="0" value={limitInput} onChange={(e) => handleLimitChange(e.target.value)} />
                  </div>
                </div>
                <p className={`stat-card__value ${lowStockItems.length > 0 ? "stat-card__value--warn" : ""}`}>{lowStockItems.length}</p>
                {lowStockItems.length > 0 && <p className="stat-card__sub">{lowStockItems.map((i) => i.name).join(", ")}</p>}
              </div>
            </div>

            <div className="admin-table-card" id="tour-inventory-table">
              <div className="admin-table-header">
                <p className="admin-table-title">Inventory</p>
                <div className="admin-table-header__right">
                  <input className="admin-search" type="text" placeholder="Search by name or category..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                  <button id="tour-add-item-btn" className="admin-add-btn" onClick={() => setShowAddItem(true)}>+ Add item</button>
                </div>
              </div>
              <div className="admin-item-list">
                {filteredItems.length === 0 ? (
                  <p className="admin-no-results">No items match &ldquo;{searchTerm}&rdquo;</p>
                ) : filteredItems.map((item) => (
                  <div key={item.id} className={`admin-item-row ${item.stock <= lowStockLimit ? "admin-item-row--low" : ""}`} onClick={() => setSelectedItem(item)}>
                    <div className="admin-item-row__emoji" style={{ background: item.bg }}>{item.emoji}</div>
                    <div className="admin-item-row__info">
                      <p className="admin-item-row__name">{item.name}</p>
                      <p className="admin-item-row__meta">{item.category}</p>
                    </div>
                    <div className="admin-item-row__right">
                      <span className={`badge ${badgeClass[item.badge]}`}>{item.badge}</span>
                      <p className="admin-item-row__price">{item.price}</p>
                      <p className={`admin-item-row__stock ${item.stock <= lowStockLimit ? "admin-item-row__stock--low" : ""}`}>{item.stock} left</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* ── Vendor Info tab ── */}
        {activeTab === "vendors" && (
          <div className="admin-table-card" id="tour-vendor-list">
            <div className="admin-table-header">
              <p className="admin-table-title">Vendors</p>
              <button id="tour-add-vendor-btn" className="admin-add-btn" onClick={() => setShowAddVendor(true)}>+ Add vendor</button>
            </div>
            <div className="admin-item-list">
              {vendors.map((vendor) => (
                <div key={vendor.id} className="admin-item-row vendor-row" onClick={() => { setSelectedVendor(vendor); setEditEmail(vendor.contactEmail); setSelectedItemIds([]); setPreviewOverride(null); setVendorEditMode(false); setEditedVendor(null); }}>
                  <div className="admin-item-row__info">
                    <p className="admin-item-row__name">{vendor.name}</p>
                    <p className="admin-item-row__meta">{vendor.contactName} · {vendor.contactEmail}</p>
                  </div>
                  <div className="vendor-items-chips">
                    {vendor.items.map((vi) => (
                      <span key={vi.itemId} className="vendor-item-chip">{vi.itemName}</span>
                    ))}
                    {vendor.items.length === 0 && <span className="vendor-item-chip" style={{ color: "#9ca3af" }}>No items yet</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Orders tab ── */}
        {activeTab === "orders" && (
          <div className="admin-table-card" id="tour-orders-list">
            <div className="admin-table-header">
              <p className="admin-table-title">Orders</p>
              <p className="admin-table-subtitle">{orders.length} order{orders.length !== 1 ? "s" : ""} this session</p>
            </div>
            {orders.length === 0 ? (
              <p className="admin-no-results" style={{ padding: "2.5rem" }}>No orders placed yet this session.</p>
            ) : (
              <div className="admin-item-list">
                {orders.map((order) => (
                  <div key={order.id} className="admin-item-row order-row">
                    <div className="admin-item-row__info">
                      <p className="admin-item-row__name">{order.customerName}</p>
                      <p className="admin-item-row__meta">{order.customerEmail} · {order.placedAt}</p>
                    </div>
                    <div className="order-row__right">
                      <div className="order-row__items">
                        {order.items.map((item, i) => (
                          <span key={i} className="vendor-item-chip">{item.name} ×{item.quantity}</span>
                        ))}
                      </div>
                      <p className="order-row__total">${order.total.toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* ── Add Item Modal ── */}
      {showAddItem && (
        <div className="modal-overlay" onClick={() => setShowAddItem(false)}>
          <div className="modal form-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal__close" onClick={() => setShowAddItem(false)}>✕</button>
            <h2 className="form-modal__title">Add new item</h2>

            <div className="form-modal__section-label">Item details</div>
            <div className="form-modal__grid">
              <div className="form-modal__field form-modal__field--full">
                <label>Name *</label>
                <input type="text" placeholder="e.g. Standing Desk" value={newItem.name} onChange={(e) => setNewItem((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="form-modal__field">
                <label>Category *</label>
                <select value={newItem.category} onChange={(e) => setNewItem((p) => ({ ...p, category: e.target.value }))}>
                  <option value="">Select a category...</option>
                  {Array.from(new Set(inventory.map((i) => i.category))).sort().map((cat) => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <div className="form-modal__field">
                <label>Resell price *</label>
                <input type="text" placeholder="e.g. 49.99" value={newItem.price} onChange={(e) => setNewItem((p) => ({ ...p, price: e.target.value }))} />
              </div>
              <div className="form-modal__field">
                <label>Stock *</label>
                <input type="number" min="0" placeholder="e.g. 10" value={newItem.stock} onChange={(e) => setNewItem((p) => ({ ...p, stock: e.target.value }))} />
              </div>
              <div className="form-modal__field">
                <label>Badge</label>
                <select value={newItem.badge} onChange={(e) => setNewItem((p) => ({ ...p, badge: e.target.value }))}>
                  <option>New</option>
                  <option>Sale</option>
                  <option>Used</option>
                </select>
              </div>
            </div>

            <div className="form-modal__field form-modal__field--full" style={{ marginTop: "0.75rem" }}>
              <label>Emoji</label>
              <div className="emoji-picker">
                {EMOJIS.map((em) => (
                  <button key={em} className={`emoji-option ${newItem.emoji === em ? "emoji-option--active" : ""}`} onClick={() => setNewItem((p) => ({ ...p, emoji: em }))}>{em}</button>
                ))}
              </div>
            </div>

            <div className="form-modal__field form-modal__field--full" style={{ marginTop: "0.75rem" }}>
              <label>Card colour</label>
              <div className="color-picker">
                {BG_COLORS.map((c) => (
                  <button key={c} className={`color-option ${newItem.bg === c ? "color-option--active" : ""}`} style={{ background: c }} onClick={() => setNewItem((p) => ({ ...p, bg: c }))} />
                ))}
              </div>
            </div>

            <div className="form-modal__section-label" style={{ marginTop: "1.25rem" }}>Vendor</div>
            <div className="form-modal__grid">
              <div className="form-modal__field form-modal__field--full">
                <label>Vendor *</label>
                <select value={newItem.vendorId} onChange={(e) => setNewItem((p) => ({ ...p, vendorId: e.target.value }))}>
                  <option value="">Select a vendor...</option>
                  {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
                </select>
              </div>
              <div className="form-modal__field">
                <label>Vendor price *</label>
                <input type="text" placeholder="e.g. 25.00" value={newItem.vendorPrice} onChange={(e) => setNewItem((p) => ({ ...p, vendorPrice: e.target.value }))} />
              </div>
              <div className="form-modal__field">
                <label>Resell price *</label>
                <input type="text" placeholder="e.g. 49.99" value={newItem.resellPrice} onChange={(e) => setNewItem((p) => ({ ...p, resellPrice: e.target.value }))} />
              </div>
            </div>

            {addItemError && <p className="form-modal__error">{addItemError}</p>}

            <div className="form-modal__actions">
              <button className="vendor-pill-btn" onClick={() => { setShowAddItem(false); setAddItemError(""); }}>Cancel</button>
              <button className="vendor-pill-btn vendor-pill-btn--send" onClick={handleAddItem}>Add item</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Add Vendor Modal ── */}
      {showAddVendor && (
        <div className="modal-overlay" onClick={() => setShowAddVendor(false)}>
          <div className="modal form-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal__close" onClick={() => setShowAddVendor(false)}>✕</button>
            <h2 className="form-modal__title">Add new vendor</h2>

            <div className="form-modal__grid">
              <div className="form-modal__field form-modal__field--full">
                <label>Company name *</label>
                <input type="text" placeholder="e.g. TechDistro Inc" value={newVendor.name} onChange={(e) => setNewVendor((p) => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="form-modal__field">
                <label>Contact name *</label>
                <input type="text" placeholder="e.g. James Reeder" value={newVendor.contactName} onChange={(e) => setNewVendor((p) => ({ ...p, contactName: e.target.value }))} />
              </div>
              <div className="form-modal__field">
                <label>Contact email *</label>
                <input type="email" placeholder="e.g. james@techdistro.com" value={newVendor.contactEmail} onChange={(e) => setNewVendor((p) => ({ ...p, contactEmail: e.target.value }))} />
              </div>
              <div className="form-modal__field">
                <label>Phone *</label>
                <input type="text" placeholder="e.g. 555-010-0010" value={newVendor.phone} onChange={(e) => setNewVendor((p) => ({ ...p, phone: e.target.value }))} />
              </div>
            </div>

            {addVendorError && <p className="form-modal__error">{addVendorError}</p>}

            <div className="form-modal__actions">
              <button className="vendor-pill-btn" onClick={() => { setShowAddVendor(false); setAddVendorError(""); }}>Cancel</button>
              <button className="vendor-pill-btn vendor-pill-btn--send" onClick={handleAddVendor}>Add vendor</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Vendor modal ── */}
      {selectedVendor && (
        <div className="modal-overlay" onClick={() => { setSelectedVendor(null); setVendorEditMode(false); }}>
          <div className="modal vendor-modal" onClick={(e) => e.stopPropagation()}>
            {!vendorEditMode ? (
              <>
                <div className="vendor-modal__header">
                  <div className="vendor-modal__avatar">{selectedVendor.name.charAt(0)}</div>
                  <div>
                    <h2 className="vendor-modal__name">{selectedVendor.name}</h2>
                    <p className="vendor-modal__item">{selectedVendor.items.length} items supplied</p>
                  </div>
                  <div className="vendor-modal__header-actions">
                    <button className="vendor-edit-btn" onClick={() => { setEditedVendor({ ...selectedVendor }); setVendorEditMode(true); }}>Edit</button>
                    <button className="modal__close vendor-modal__close-inline" onClick={() => { setSelectedVendor(null); setVendorEditMode(false); }}>✕</button>
                  </div>
                </div>
                <div className="vendor-modal__body">
                  <table className="modal__props">
                    <tbody>
                      <tr><td className="modal__prop-label">Contact</td><td className="modal__prop-value">{selectedVendor.contactName}</td></tr>
                      <tr><td className="modal__prop-label">Phone</td><td className="modal__prop-value">{selectedVendor.phone}</td></tr>
                      <tr>
                        <td className="modal__prop-label">Email</td>
                        <td className="modal__prop-value"><input className="vendor-email-input" type="email" value={editEmail} onChange={(e) => setEditEmail(e.target.value)} placeholder="Enter vendor email" /></td>
                      </tr>
                      <tr>
                        <td className="modal__prop-label">Your email</td>
                        <td className="modal__prop-value"><input className="vendor-email-input" type="email" value={replyTo} onChange={(e) => setReplyTo(e.target.value)} placeholder="Replies will come here" /></td>
                      </tr>
                    </tbody>
                  </table>
                  <div className="vendor-items-table">
                    <p className="vendor-items-table__label">Items supplied</p>
                    <table className="vendor-items-table__grid">
                      <thead><tr><th style={{ width: "28px" }}></th><th>Item</th><th>Vendor price</th><th>Resell price</th></tr></thead>
                      <tbody>
                        {selectedVendor.items.map((vi) => (
                          <tr key={vi.itemId} className={`vendor-items-table__row ${selectedItemIds.includes(vi.itemId) ? "vendor-items-table__row--selected" : ""}`} onClick={() => toggleItemSelection(vi.itemId)}>
                            <td><input type="checkbox" className="vendor-item-checkbox" checked={selectedItemIds.includes(vi.itemId)} onChange={() => toggleItemSelection(vi.itemId)} onClick={(e) => e.stopPropagation()} /></td>
                            <td>{vi.itemName}</td><td>{vi.vendorPrice}</td><td>{vi.resellPrice}</td>
                          </tr>
                        ))}
                        {selectedVendor.items.length === 0 && <tr><td colSpan={4} style={{ textAlign: "center", color: "#9ca3af", padding: "1rem" }}>No items assigned yet</td></tr>}
                      </tbody>
                    </table>
                  </div>
                  <div className="vendor-email-section">
                    <div className="vendor-email-section__header">
                      <p className="vendor-email-section__label">Email template</p>
                      <span className="vendor-email-section__hint">Use [ITEM] · select items above</span>
                    </div>
                    <textarea className="vendor-email-textarea" value={emailTemplate} onChange={(e) => setEmailTemplate(e.target.value)} rows={5} />
                    {selectedItemIds.length > 0 && (
                      <div className="vendor-email-preview">
                        <p className="vendor-email-preview__label">Preview — editable</p>
                        <textarea className="vendor-email-preview__body vendor-email-preview__textarea" value={previewText} onChange={(e) => setPreviewOverride(e.target.value)} rows={7} />
                      </div>
                    )}
                    <div className="vendor-modal__actions">
                      <button className={`vendor-pill-btn ${templateSaved ? "vendor-pill-btn--saved" : ""}`} onClick={handleSaveTemplate}>{templateSaved ? "Saved ✓" : "Save template"}</button>
                      <button className="vendor-pill-btn vendor-pill-btn--send" onClick={handleSendEmail}>Send email →</button>
                      <button className="vendor-pill-btn vendor-pill-btn--close" onClick={() => setSelectedVendor(null)}>Save & Close</button>
                    </div>
                  </div>
                </div>
              </>
            ) : (
              editedVendor && (
                <>
                  <h2 className="form-modal__title">Edit vendor</h2>
                  <div className="form-modal__grid">
                    <div className="form-modal__field form-modal__field--full">
                      <label>Company name</label>
                      <input type="text" autoComplete="off" value={editedVendor.name} onChange={(e) => setEditedVendor((p) => p ? { ...p, name: e.target.value } : p)} />
                    </div>
                    <div className="form-modal__field">
                      <label>Contact name</label>
                      <input type="text" autoComplete="off" value={editedVendor.contactName} onChange={(e) => setEditedVendor((p) => p ? { ...p, contactName: e.target.value } : p)} />
                    </div>
                    <div className="form-modal__field">
                      <label>Contact email</label>
                      <input type="text" autoComplete="off" value={editedVendor.contactEmail} onChange={(e) => setEditedVendor((p) => p ? { ...p, contactEmail: e.target.value } : p)} />
                    </div>
                    <div className="form-modal__field">
                      <label>Phone</label>
                      <input type="text" autoComplete="off" value={editedVendor.phone} onChange={(e) => setEditedVendor((p) => p ? { ...p, phone: e.target.value } : p)} />
                    </div>
                  </div>
                  <div className="vendor-items-table" style={{ marginTop: "1.25rem" }}>
                    <p className="vendor-items-table__label">Items supplied</p>
                    <table className="vendor-items-table__grid">
                      <thead><tr><th>Item</th><th>Vendor price</th><th>Resell price</th><th style={{ width: "32px" }}></th></tr></thead>
                      <tbody>
                        {editedVendor.items.map((vi, idx) => (
                          <tr key={vi.itemId}>
                            <td>{vi.itemName}</td>
                            <td><input className="vendor-email-input" type="text" value={vi.vendorPrice} onChange={(e) => setEditedVendor((p) => p ? { ...p, items: p.items.map((item, i) => i === idx ? { ...item, vendorPrice: e.target.value } : item) } : p)} /></td>
                            <td><input className="vendor-email-input" type="text" value={vi.resellPrice} onChange={(e) => setEditedVendor((p) => p ? { ...p, items: p.items.map((item, i) => i === idx ? { ...item, resellPrice: e.target.value } : item) } : p)} /></td>
                            <td><button className="vendor-item-remove" onClick={() => setEditedVendor((p) => p ? { ...p, items: p.items.filter((_, i) => i !== idx) } : p)}>✕</button></td>
                          </tr>
                        ))}
                        {editedVendor.items.length === 0 && <tr><td colSpan={4} style={{ textAlign: "center", color: "#9ca3af", padding: "0.75rem" }}>No items</td></tr>}
                      </tbody>
                    </table>
                  </div>
                  <div className="form-modal__actions" style={{ marginTop: "1.25rem" }}>
                    <button className="vendor-pill-btn" onClick={() => setVendorEditMode(false)}>Cancel</button>
                    <button className="vendor-pill-btn vendor-pill-btn--send" onClick={() => { addVendor(editedVendor); setSelectedVendor(editedVendor); setVendorEditMode(false); }}>Save changes</button>
                  </div>
                </>
              )
            )}
          </div>
        </div>
      )}

      {/* ── Item detail / edit modal ── */}
      {selectedItem && (
        <div className="modal-overlay" onClick={() => { setSelectedItem(null); setEditMode(false); setShowDeleteConfirm(false); }}>
          <div className="modal form-modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal__close" onClick={() => { setSelectedItem(null); setEditMode(false); setShowDeleteConfirm(false); }}>✕</button>

            {!editMode ? (
              <>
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
                  {!showDeleteConfirm ? (
                    <div className="form-modal__actions" style={{ marginTop: "1.25rem" }}>
                      <button className="vendor-pill-btn vendor-pill-btn--error" onClick={() => setShowDeleteConfirm(true)}>Delete</button>
                      <button className="vendor-pill-btn vendor-pill-btn--send" onClick={() => { setEditedItem({ ...selectedItem }); setEditMode(true); }}>Edit item</button>
                    </div>
                  ) : (
                    <div className="delete-confirm">
                      <p className="delete-confirm__text">Are you sure you want to delete <strong>{selectedItem.name}</strong>? This cannot be undone.</p>
                      <div className="form-modal__actions">
                        <button className="vendor-pill-btn" onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
                        <button className="vendor-pill-btn vendor-pill-btn--error" onClick={() => { deleteInventoryItem(selectedItem.id); setSelectedItem(null); setShowDeleteConfirm(false); }}>Yes, delete</button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              editedItem && (
                <>
                  <h2 className="form-modal__title">Edit item</h2>
                  <div className="form-modal__grid">
                    <div className="form-modal__field form-modal__field--full">
                      <label>Name</label>
                      <input type="text" value={editedItem.name} onChange={(e) => setEditedItem((p) => p ? { ...p, name: e.target.value } : p)} />
                    </div>
                    <div className="form-modal__field">
                      <label>Category</label>
                      <select value={editedItem.category} onChange={(e) => setEditedItem((p) => p ? { ...p, category: e.target.value } : p)}>
                        {Array.from(new Set(inventory.map((i) => i.category))).sort().map((cat) => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-modal__field">
                      <label>Price</label>
                      <input type="text" value={editedItem.price} onChange={(e) => setEditedItem((p) => p ? { ...p, price: e.target.value } : p)} />
                    </div>
                    <div className="form-modal__field">
                      <label>Stock</label>
                      <input type="number" min="0" value={editedItem.stock} onChange={(e) => setEditedItem((p) => p ? { ...p, stock: parseInt(e.target.value) || 0 } : p)} />
                    </div>
                    <div className="form-modal__field">
                      <label>Badge</label>
                      <select value={editedItem.badge} onChange={(e) => setEditedItem((p) => p ? { ...p, badge: e.target.value } : p)}>
                        <option>New</option><option>Sale</option><option>Used</option>
                      </select>
                    </div>
                  </div>
                  <div className="form-modal__field form-modal__field--full" style={{ marginTop: "0.75rem" }}>
                    <label>Emoji</label>
                    <div className="emoji-picker">
                      {EMOJIS.map((em) => (
                        <button key={em} className={`emoji-option ${editedItem.emoji === em ? "emoji-option--active" : ""}`} onClick={() => setEditedItem((p) => p ? { ...p, emoji: em } : p)}>{em}</button>
                      ))}
                    </div>
                  </div>
                  <div className="form-modal__field form-modal__field--full" style={{ marginTop: "0.75rem" }}>
                    <label>Card colour</label>
                    <div className="color-picker">
                      {BG_COLORS.map((c) => (
                        <button key={c} className={`color-option ${editedItem.bg === c ? "color-option--active" : ""}`} style={{ background: c }} onClick={() => setEditedItem((p) => p ? { ...p, bg: c } : p)} />
                      ))}
                    </div>
                  </div>
                  <div className="form-modal__actions" style={{ marginTop: "1.25rem" }}>
                    <button className="vendor-pill-btn" onClick={() => setEditMode(false)}>Cancel</button>
                    <button className="vendor-pill-btn vendor-pill-btn--send" onClick={() => { updateInventoryItem(editedItem); setSelectedItem(editedItem); setEditMode(false); }}>Save changes</button>
                  </div>
                </>
              )
            )}
          </div>
        </div>
      )}
    </div>
  );
}