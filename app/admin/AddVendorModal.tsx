"use client";

import { useState } from "react";
import { useMarketplace } from "../MarketplaceContext";
import Modal from "../comps/Modal";
import Field from "../comps/Field";

const emptyVendor = { name: "", contactName: "", contactEmail: "", phone: "" };

export default function AddVendorModal({ onClose }: { onClose: () => void }) {
  const { vendors, saveVendor } = useMarketplace();
  const [draft, setDraft] = useState(emptyVendor);
  const [error, setError] = useState("");

  const set = (key: keyof typeof emptyVendor) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setDraft((p) => ({ ...p, [key]: e.target.value }));

  const handleAdd = () => {
    if (Object.values(draft).some((v) => !v.trim())) { setError("Please fill in all fields."); return; }
    saveVendor({
      id: Math.max(0, ...vendors.map((v) => v.id)) + 1,
      name: draft.name.trim(),
      contactName: draft.contactName.trim(),
      contactEmail: draft.contactEmail.trim(),
      phone: draft.phone.trim(),
      items: [],
    });
    onClose();
  };

  return (
    <Modal onClose={onClose} label="Add new vendor" className="form-modal">
      <form onSubmit={(e) => { e.preventDefault(); handleAdd(); }} noValidate>
        <h2 className="form-modal__title">Add new vendor</h2>
        <div className="form-modal__grid">
          <Field label="Company name *" full>
            {(id) => <input id={id} type="text" placeholder="e.g. TechDistro Inc" value={draft.name} onChange={set("name")} />}
          </Field>
          <Field label="Contact name *">
            {(id) => <input id={id} type="text" placeholder="e.g. James Reeder" value={draft.contactName} onChange={set("contactName")} />}
          </Field>
          <Field label="Contact email *">
            {(id) => <input id={id} type="email" placeholder="e.g. james@techdistro.com" value={draft.contactEmail} onChange={set("contactEmail")} />}
          </Field>
          <Field label="Phone *">
            {(id) => <input id={id} type="tel" placeholder="e.g. 555-010-0010" value={draft.phone} onChange={set("phone")} />}
          </Field>
        </div>

        {error && <p className="form-modal__error" role="alert">{error}</p>}

        <div className="form-modal__actions">
          <button type="button" className="vendor-pill-btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="vendor-pill-btn vendor-pill-btn--send">Add vendor</button>
        </div>
      </form>
    </Modal>
  );
}
