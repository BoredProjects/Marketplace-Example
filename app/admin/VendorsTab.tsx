"use client";

import { useState } from "react";
import { useMarketplace } from "../MarketplaceContext";
import { clickable } from "../comps/clickable";
import AddVendorModal from "./AddVendorModal";
import VendorModal, { DEFAULT_TEMPLATE } from "./VendorModal";

interface VendorsTabProps {
  templates: Record<number, string>;
  onTemplateChange: (vendorId: number, text: string) => void;
}

export default function VendorsTab({ templates, onTemplateChange }: VendorsTabProps) {
  const { vendors } = useMarketplace();
  const [selectedVendorId, setSelectedVendorId] = useState<number | null>(null);
  const [showAddVendor, setShowAddVendor] = useState(false);

  const selectedVendor = vendors.find((v) => v.id === selectedVendorId) ?? null;

  return (
    <>
      <section className="admin-table-card" id="tour-vendor-list" aria-labelledby="vendors-heading">
        <div className="admin-table-header">
          <h2 className="admin-table-title" id="vendors-heading">Vendors</h2>
          <button type="button" id="tour-add-vendor-btn" className="admin-add-btn" onClick={() => setShowAddVendor(true)}>+ Add vendor</button>
        </div>
        <div className="admin-item-list">
          {vendors.map((vendor) => (
            <div key={vendor.id} className="admin-item-row vendor-row" {...clickable(() => setSelectedVendorId(vendor.id))}>
              <div className="admin-item-row__info">
                <p className="admin-item-row__name">{vendor.name}</p>
                <p className="admin-item-row__meta">{vendor.contactName} · {vendor.contactEmail}</p>
              </div>
              <div className="vendor-items-chips">
                {vendor.items.map((vi) => (
                  <span key={vi.itemId} className="vendor-item-chip">{vi.itemName}</span>
                ))}
                {vendor.items.length === 0 && <span className="vendor-item-chip vendor-item-chip--empty">No items yet</span>}
              </div>
            </div>
          ))}
        </div>
      </section>

      {showAddVendor && <AddVendorModal onClose={() => setShowAddVendor(false)} />}
      {selectedVendor && (
        <VendorModal
          key={selectedVendor.id}
          vendor={selectedVendor}
          template={templates[selectedVendor.id] ?? DEFAULT_TEMPLATE}
          onTemplateChange={(text) => onTemplateChange(selectedVendor.id, text)}
          onClose={() => setSelectedVendorId(null)}
        />
      )}
    </>
  );
}
