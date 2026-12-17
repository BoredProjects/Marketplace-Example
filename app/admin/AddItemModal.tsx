"use client";

import { useState } from "react";
import { useMarketplace } from "../MarketplaceContext";
import { parsePrice } from "../lib/money";
import Modal from "../comps/Modal";
import Field from "../comps/Field";
import ItemFields, { ItemDraft, emptyItemDraft, validateItemDraft } from "./ItemFields";

export default function AddItemModal({ categories, onClose }: { categories: string[]; onClose: () => void }) {
  const { inventory, vendors, addInventoryItem } = useMarketplace();
  const [draft, setDraft] = useState<ItemDraft>(emptyItemDraft);
  const [vendorId, setVendorId] = useState("");
  const [vendorPrice, setVendorPrice] = useState("");
  const [error, setError] = useState("");

  const handleAdd = () => {
    const fields = validateItemDraft(draft);
    if (typeof fields === "string") { setError(fields); return; }
    if (!vendorId) { setError("Please select a vendor."); return; }
    const cost = parsePrice(vendorPrice);
    if (cost === null) { setError("Vendor price must be a number, e.g. 25.00."); return; }

    const id = Math.max(0, ...inventory.map((i) => i.id)) + 1;
    addInventoryItem({ id, ...fields }, Number(vendorId), cost);
    onClose();
  };

  return (
    <Modal onClose={onClose} label="Add new item" className="form-modal">
      <form onSubmit={(e) => { e.preventDefault(); handleAdd(); }} noValidate>
        <h2 className="form-modal__title">Add new item</h2>

        <div className="form-modal__section-label">Item details</div>
        <ItemFields draft={draft} categories={categories} onChange={setDraft} />

        <div className="form-modal__section-label form-modal__section-label--spaced">Vendor</div>
        <div className="form-modal__grid">
          <Field label="Vendor *">
            {(id) => (
              <select id={id} value={vendorId} onChange={(e) => setVendorId(e.target.value)}>
                <option value="">Select a vendor...</option>
                {vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
              </select>
            )}
          </Field>
          <Field label="Vendor price *">
            {(id) => <input id={id} type="text" inputMode="decimal" placeholder="e.g. 25.00" value={vendorPrice} onChange={(e) => setVendorPrice(e.target.value)} />}
          </Field>
        </div>

        {error && <p className="form-modal__error" role="alert">{error}</p>}

        <div className="form-modal__actions">
          <button type="button" className="vendor-pill-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="vendor-pill-btn vendor-pill-btn--send">Add item</button>
        </div>
      </form>
    </Modal>
  );
}
