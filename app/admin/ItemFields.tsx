"use client";

import { BADGES, Badge, Item } from "../inventory";
import { parsePrice } from "../lib/money";
import Field from "../comps/Field";

const EMOJIS = ["📦","🪑","💻","🖥️","🎧","🪴","⌨️","🖱️","🪵","📷","🔌","🔆","📚","☕","🗒️","🗂️","🗄️","🪣","💨","💡","🧊","🛒","🖨️","📱","🔋"];
const BG_COLORS = ["#f3f4f6","#fef9ec","#eef6ff","#fef0f0","#eefaf4","#f0f4ff","#fdf4e7","#fffbea"];

/** Item fields as typed into the form: price and stock stay text until saved. */
export interface ItemDraft {
  name: string;
  category: string;
  price: string;
  stock: string;
  badge: Badge;
  emoji: string;
  bg: string;
}

export const emptyItemDraft: ItemDraft = {
  name: "", category: "", price: "", stock: "", badge: "New", emoji: "📦", bg: BG_COLORS[0],
};

export function draftFromItem(item: Item): ItemDraft {
  return { ...item, price: item.price.toFixed(2), stock: String(item.stock) };
}

/** Check a draft and turn it into item fields, or return an error message. */
export function validateItemDraft(draft: ItemDraft): Omit<Item, "id"> | string {
  if (!draft.name.trim() || !draft.category.trim() || !draft.price.trim() || !draft.stock.trim()) {
    return "Please fill in all required fields.";
  }
  const price = parsePrice(draft.price);
  if (price === null) return "Price must be a number, e.g. 49.99.";
  const stock = Number(draft.stock);
  if (!Number.isInteger(stock) || stock < 0) return "Stock must be a whole number of 0 or more.";
  return { ...draft, name: draft.name.trim(), category: draft.category.trim(), price, stock };
}

interface ItemFieldsProps {
  draft: ItemDraft;
  categories: string[];
  onChange: (draft: ItemDraft) => void;
}

export default function ItemFields({ draft, categories, onChange }: ItemFieldsProps) {
  const set = <K extends keyof ItemDraft>(key: K, value: ItemDraft[K]) => onChange({ ...draft, [key]: value });

  return (
    <>
      <div className="form-modal__grid">
        <Field label="Name *" full>
          {(id) => <input id={id} type="text" placeholder="e.g. Standing Desk" value={draft.name} onChange={(e) => set("name", e.target.value)} />}
        </Field>
        <Field label="Category *">
          {(id) => (
            <select id={id} value={draft.category} onChange={(e) => set("category", e.target.value)}>
              <option value="">Select a category...</option>
              {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          )}
        </Field>
        <Field label="Price *">
          {(id) => <input id={id} type="text" inputMode="decimal" placeholder="e.g. 49.99" value={draft.price} onChange={(e) => set("price", e.target.value)} />}
        </Field>
        <Field label="Stock *">
          {(id) => <input id={id} type="number" min="0" step="1" placeholder="e.g. 10" value={draft.stock} onChange={(e) => set("stock", e.target.value)} />}
        </Field>
        <Field label="Badge">
          {(id) => (
            <select id={id} value={draft.badge} onChange={(e) => set("badge", e.target.value as Badge)}>
              {BADGES.map((b) => <option key={b}>{b}</option>)}
            </select>
          )}
        </Field>
      </div>

      <fieldset className="form-modal__field form-modal__field--full form-modal__fieldset">
        <legend>Emoji</legend>
        <div className="emoji-picker">
          {EMOJIS.map((em) => (
            <button
              type="button"
              key={em}
              className={`emoji-option ${draft.emoji === em ? "emoji-option--active" : ""}`}
              aria-pressed={draft.emoji === em}
              onClick={() => set("emoji", em)}
            >
              {em}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="form-modal__field form-modal__field--full form-modal__fieldset">
        <legend>Card colour</legend>
        <div className="color-picker">
          {BG_COLORS.map((c) => (
            <button
              type="button"
              key={c}
              className={`color-option ${draft.bg === c ? "color-option--active" : ""}`}
              style={{ background: c }}
              aria-label={`Colour ${c}`}
              aria-pressed={draft.bg === c}
              onClick={() => set("bg", c)}
            />
          ))}
        </div>
      </fieldset>
    </>
  );
}
