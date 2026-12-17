"use client";

import { useEffect, useState } from "react";
import { Vendor } from "../vendors";
import { useMarketplace } from "../MarketplaceContext";
import { formatPrice, parsePrice } from "../lib/money";
import Modal, { CloseButton } from "../comps/Modal";
import Field from "../comps/Field";

export const DEFAULT_TEMPLATE = "Hi,\n\nWe are running low on stock for [ITEM] and would like to place a new order. Could you please let us know availability and lead times?\n\nThank you,\nYour Marketplace";

interface VendorModalProps {
  vendor: Vendor;
  template: string;
  onTemplateChange: (text: string) => void;
  onClose: () => void;
}

/** Fill [ITEM] in the template with the selected item names. */
export function fillTemplate(template: string, itemNames: string[]): string {
  if (itemNames.length === 0) return template;
  const names = itemNames.map((n) => `${n}'s`);
  const label = names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
  return template.replace(/\[ITEM\]/g, label);
}

export default function VendorModal({ vendor, template, onTemplateChange, onClose }: VendorModalProps) {
  const [editing, setEditing] = useState(false);

  return (
    <Modal onClose={onClose} label={editing ? `Edit ${vendor.name}` : vendor.name} className="vendor-modal" showClose={false}>
      {editing ? (
        <VendorEditForm vendor={vendor} onDone={() => setEditing(false)} />
      ) : (
        <VendorDetails vendor={vendor} template={template} onTemplateChange={onTemplateChange} onEdit={() => setEditing(true)} onClose={onClose} />
      )}
    </Modal>
  );
}

function VendorDetails({ vendor, template, onTemplateChange, onEdit, onClose }: Omit<VendorModalProps, "onClose"> & { onEdit: () => void; onClose: () => void }) {
  const [email, setEmail] = useState(vendor.contactEmail);
  const [replyTo, setReplyTo] = useState("");
  const [selectedItemIds, setSelectedItemIds] = useState<number[]>([]);
  const [previewOverride, setPreviewOverride] = useState<string | null>(null);
  const [templateSaved, setTemplateSaved] = useState(false);

  useEffect(() => {
    if (!templateSaved) return;
    const t = setTimeout(() => setTemplateSaved(false), 2000);
    return () => clearTimeout(t);
  }, [templateSaved]);

  const toggleItem = (itemId: number) => {
    setSelectedItemIds((prev) => (prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]));
    setPreviewOverride(null);
  };

  const selectedNames = vendor.items.filter((vi) => selectedItemIds.includes(vi.itemId)).map((vi) => vi.itemName);
  const previewText = previewOverride ?? fillTemplate(template, selectedNames);

  const handleSendEmail = () => {
    const subject = `Stock Enquiry - ${vendor.name}`;
    window.open(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(previewText)}`);
  };

  return (
    <>
      <div className="vendor-modal__header">
        <div className="vendor-modal__avatar" aria-hidden="true">{vendor.name.charAt(0)}</div>
        <div>
          <h2 className="vendor-modal__name">{vendor.name}</h2>
          <p className="vendor-modal__item">{vendor.items.length} items supplied</p>
        </div>
        <div className="vendor-modal__header-actions">
          <button type="button" className="vendor-edit-btn" onClick={onEdit}>Edit</button>
          <CloseButton onClick={onClose} className="vendor-modal__close-inline" />
        </div>
      </div>
      <div className="vendor-modal__body">
        <table className="modal__props">
          <tbody>
            <tr><td className="modal__prop-label">Contact</td><td className="modal__prop-value">{vendor.contactName}</td></tr>
            <tr><td className="modal__prop-label">Phone</td><td className="modal__prop-value">{vendor.phone}</td></tr>
            <tr>
              <td className="modal__prop-label"><label htmlFor="vendor-email">Email</label></td>
              <td className="modal__prop-value"><input id="vendor-email" className="vendor-email-input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter vendor email" /></td>
            </tr>
            <tr>
              <td className="modal__prop-label"><label htmlFor="vendor-reply-to">Your email</label></td>
              <td className="modal__prop-value"><input id="vendor-reply-to" className="vendor-email-input" type="email" value={replyTo} onChange={(e) => setReplyTo(e.target.value)} placeholder="Replies will come here" /></td>
            </tr>
          </tbody>
        </table>

        <div className="vendor-items-table">
          <p className="vendor-items-table__label">Items supplied</p>
          <div className="vendor-items-table__scroll">
            <table className="vendor-items-table__grid">
              <thead><tr><th className="vendor-items-table__check-col"><span className="visually-hidden">Select</span></th><th>Item</th><th>Vendor price</th><th>Resell price</th></tr></thead>
              <tbody>
                {vendor.items.map((vi) => {
                  const selected = selectedItemIds.includes(vi.itemId);
                  return (
                    <tr key={vi.itemId} className={`vendor-items-table__row ${selected ? "vendor-items-table__row--selected" : ""}`} onClick={() => toggleItem(vi.itemId)}>
                      <td><input type="checkbox" className="vendor-item-checkbox" aria-label={`Include ${vi.itemName} in the email`} checked={selected} onChange={() => toggleItem(vi.itemId)} onClick={(e) => e.stopPropagation()} /></td>
                      <td>{vi.itemName}</td><td>{formatPrice(vi.vendorPrice)}</td><td>{formatPrice(vi.resellPrice)}</td>
                    </tr>
                  );
                })}
                {vendor.items.length === 0 && <tr><td colSpan={4} className="vendor-items-table__empty">No items assigned yet</td></tr>}
              </tbody>
            </table>
          </div>
        </div>

        <div className="vendor-email-section">
          <div className="vendor-email-section__header">
            <label className="vendor-email-section__label" htmlFor="vendor-template">Email template</label>
            <span className="vendor-email-section__hint">Use [ITEM] · select items above</span>
          </div>
          <textarea id="vendor-template" className="vendor-email-textarea" value={template} onChange={(e) => onTemplateChange(e.target.value)} rows={5} />
          {selectedItemIds.length > 0 && (
            <div className="vendor-email-preview">
              <label className="vendor-email-preview__label" htmlFor="vendor-preview">Preview, editable</label>
              <textarea id="vendor-preview" className="vendor-email-preview__body vendor-email-preview__textarea" value={previewText} onChange={(e) => setPreviewOverride(e.target.value)} rows={7} />
            </div>
          )}
          <div className="vendor-modal__actions">
            <button type="button" className={`vendor-pill-btn ${templateSaved ? "vendor-pill-btn--saved" : ""}`} onClick={() => setTemplateSaved(true)}>{templateSaved ? "Saved ✓" : "Save template"}</button>
            <button type="button" className="vendor-pill-btn vendor-pill-btn--send" onClick={handleSendEmail}>Send email →</button>
            <button type="button" className="vendor-pill-btn vendor-pill-btn--close" onClick={onClose}>Save & Close</button>
          </div>
        </div>
      </div>
    </>
  );
}

function VendorEditForm({ vendor, onDone }: { vendor: Vendor; onDone: () => void }) {
  const { saveVendor } = useMarketplace();
  const [draft, setDraft] = useState({
    ...vendor,
    items: vendor.items.map((vi) => ({ ...vi, vendorPrice: vi.vendorPrice.toFixed(2), resellPrice: vi.resellPrice.toFixed(2) })),
  });
  const [error, setError] = useState("");

  type TextKey = "name" | "contactName" | "contactEmail" | "phone";
  const set = (key: TextKey) => (e: React.ChangeEvent<HTMLInputElement>) => setDraft((p) => ({ ...p, [key]: e.target.value }));
  const setItemPrice = (idx: number, key: "vendorPrice" | "resellPrice", value: string) =>
    setDraft((p) => ({ ...p, items: p.items.map((it, i) => (i === idx ? { ...it, [key]: value } : it)) }));

  const handleSave = () => {
    const items = draft.items.map((vi) => ({ ...vi, vendorPrice: parsePrice(vi.vendorPrice), resellPrice: parsePrice(vi.resellPrice) }));
    if (items.some((vi) => vi.vendorPrice === null || vi.resellPrice === null)) {
      setError("Prices must be numbers, e.g. 25.00.");
      return;
    }
    saveVendor({ ...draft, items: items.map((vi) => ({ ...vi, vendorPrice: vi.vendorPrice!, resellPrice: vi.resellPrice! })) });
    onDone();
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} noValidate className="vendor-edit-form">
      <h2 className="form-modal__title">Edit vendor</h2>
      <div className="form-modal__grid">
        <Field label="Company name" full>
          {(id) => <input id={id} type="text" autoComplete="off" value={draft.name} onChange={set("name")} />}
        </Field>
        <Field label="Contact name">
          {(id) => <input id={id} type="text" autoComplete="off" value={draft.contactName} onChange={set("contactName")} />}
        </Field>
        <Field label="Contact email">
          {(id) => <input id={id} type="email" autoComplete="off" value={draft.contactEmail} onChange={set("contactEmail")} />}
        </Field>
        <Field label="Phone">
          {(id) => <input id={id} type="tel" autoComplete="off" value={draft.phone} onChange={set("phone")} />}
        </Field>
      </div>
      <div className="vendor-items-table vendor-items-table--spaced">
        <p className="vendor-items-table__label">Items supplied</p>
        <div className="vendor-items-table__scroll">
          <table className="vendor-items-table__grid">
            <thead><tr><th>Item</th><th>Vendor price</th><th>Resell price</th><th><span className="visually-hidden">Remove</span></th></tr></thead>
            <tbody>
              {draft.items.map((vi, idx) => (
                <tr key={vi.itemId}>
                  <td>{vi.itemName}</td>
                  <td><input className="vendor-email-input" type="text" inputMode="decimal" aria-label={`${vi.itemName} vendor price`} value={vi.vendorPrice} onChange={(e) => setItemPrice(idx, "vendorPrice", e.target.value)} /></td>
                  <td><input className="vendor-email-input" type="text" inputMode="decimal" aria-label={`${vi.itemName} resell price`} value={vi.resellPrice} onChange={(e) => setItemPrice(idx, "resellPrice", e.target.value)} /></td>
                  <td><button type="button" className="vendor-item-remove" aria-label={`Remove ${vi.itemName} from this vendor`} onClick={() => setDraft((p) => ({ ...p, items: p.items.filter((_, i) => i !== idx) }))}>✕</button></td>
                </tr>
              ))}
              {draft.items.length === 0 && <tr><td colSpan={4} className="vendor-items-table__empty">No items</td></tr>}
            </tbody>
          </table>
        </div>
      </div>
      {error && <p className="form-modal__error vendor-modal__error" role="alert">{error}</p>}
      <div className="form-modal__actions">
        <button type="button" className="vendor-pill-btn" onClick={onDone}>Cancel</button>
        <button type="submit" className="vendor-pill-btn vendor-pill-btn--send">Save changes</button>
      </div>
    </form>
  );
}
