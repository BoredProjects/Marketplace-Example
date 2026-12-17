"use client";

import { useState } from "react";
import { Item, badgeClass } from "../inventory";
import { useMarketplace } from "../MarketplaceContext";
import { formatPrice } from "../lib/money";
import Modal from "../comps/Modal";
import ItemFields, { ItemDraft, draftFromItem, validateItemDraft } from "./ItemFields";

type Mode = "view" | "edit" | "confirmDelete";

export default function ItemModal({ item, categories, onClose }: { item: Item; categories: string[]; onClose: () => void }) {
  const { updateInventoryItem, deleteInventoryItem } = useMarketplace();
  const [mode, setMode] = useState<Mode>("view");
  const [draft, setDraft] = useState<ItemDraft>(() => draftFromItem(item));
  const [error, setError] = useState("");

  const handleSave = () => {
    const fields = validateItemDraft(draft);
    if (typeof fields === "string") { setError(fields); return; }
    updateInventoryItem({ id: item.id, ...fields });
    setError("");
    setMode("view");
  };

  return (
    <Modal onClose={onClose} label={mode === "edit" ? `Edit ${item.name}` : item.name} className="form-modal">
      {mode === "edit" ? (
        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} noValidate>
          <h2 className="form-modal__title">Edit item</h2>
          <ItemFields draft={draft} categories={categories} onChange={setDraft} />
          {error && <p className="form-modal__error" role="alert">{error}</p>}
          <div className="form-modal__actions">
            <button type="button" className="vendor-pill-btn" onClick={() => { setMode("view"); setError(""); }}>Cancel</button>
            <button type="submit" className="vendor-pill-btn vendor-pill-btn--send">Save changes</button>
          </div>
        </form>
      ) : (
        <>
          <div className="modal__img" style={{ background: item.bg }} aria-hidden="true">{item.emoji}</div>
          <div className="modal__body">
            <div className="modal__header">
              <h2 className="modal__title">{item.name}</h2>
              <span className={`badge ${badgeClass[item.badge]}`}>{item.badge}</span>
            </div>
            <table className="modal__props">
              <tbody>
                <tr><td className="modal__prop-label">Category</td><td className="modal__prop-value">{item.category}</td></tr>
                <tr><td className="modal__prop-label">Price</td><td className="modal__prop-value">{formatPrice(item.price)}</td></tr>
                <tr><td className="modal__prop-label">Stock</td><td className="modal__prop-value">{item.stock > 0 ? `${item.stock} left` : "Out of stock"}</td></tr>
                <tr><td className="modal__prop-label">Condition</td><td className="modal__prop-value">{item.badge}</td></tr>
              </tbody>
            </table>
            {mode === "view" ? (
              <div className="form-modal__actions">
                <button type="button" className="vendor-pill-btn vendor-pill-btn--error" onClick={() => setMode("confirmDelete")}>Delete</button>
                <button type="button" className="vendor-pill-btn vendor-pill-btn--send" onClick={() => { setDraft(draftFromItem(item)); setMode("edit"); }}>Edit item</button>
              </div>
            ) : (
              <div className="delete-confirm" role="alert">
                <p className="delete-confirm__text">Are you sure you want to delete <strong>{item.name}</strong>? This cannot be undone.</p>
                <div className="form-modal__actions">
                  <button type="button" className="vendor-pill-btn" onClick={() => setMode("view")}>Cancel</button>
                  <button type="button" className="vendor-pill-btn vendor-pill-btn--error" onClick={() => { deleteInventoryItem(item.id); onClose(); }}>Yes, delete</button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}
