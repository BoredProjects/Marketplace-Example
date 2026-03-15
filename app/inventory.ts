export interface Item {
  id: number;
  name: string;
  category: string;
  stock: number;
  price: string;
  badge: string;
  emoji: string;
  bg: string;
}

export const initialInventory: Item[] = [
  { id: 1,  name: "Ergonomic Chair",             category: "Furniture",   stock: 10, price: "$249.00", badge: "New",  emoji: "🪑", bg: "#f3f4f6" },
  { id: 2,  name: "Laptop Stand",                category: "Electronics", stock: 12, price: "$59.99",  badge: "Sale", emoji: "💻", bg: "#fef9ec" },
  { id: 3,  name: "Storage Box Set",             category: "Home",        stock: 34, price: "$34.00",  badge: "New",  emoji: "📦", bg: "#eef6ff" },
  { id: 4,  name: '27" Monitor',                 category: "Electronics", stock: 5,  price: "$399.00", badge: "Used", emoji: "🖥️", bg: "#f3f4f6" },
  { id: 5,  name: "Noise Cancelling Headphones", category: "Audio",       stock: 8,  price: "$179.00", badge: "Sale", emoji: "🎧", bg: "#fef0f0" },
  { id: 6,  name: "Desk Plant",                  category: "Decor",       stock: 20, price: "$18.00",  badge: "New",  emoji: "🪴", bg: "#eefaf4" },
  { id: 7,  name: "Mechanical Keyboard",         category: "Electronics", stock: 15, price: "$129.00", badge: "New",  emoji: "⌨️", bg: "#f0f4ff" },
  { id: 8,  name: "Wireless Mouse",              category: "Electronics", stock: 22, price: "$49.00",  badge: "Sale", emoji: "🖱️", bg: "#fef9ec" },
  { id: 9,  name: "Standing Desk",               category: "Furniture",   stock: 3,  price: "$599.00", badge: "New",  emoji: "🪵", bg: "#fdf4e7" },
  { id: 10, name: "Webcam HD",                   category: "Electronics", stock: 18, price: "$89.00",  badge: "New",  emoji: "📷", bg: "#eef6ff" },
  { id: 11, name: "USB-C Hub",                   category: "Electronics", stock: 40, price: "$39.99",  badge: "Sale", emoji: "🔌", bg: "#f3f4f6" },
  { id: 12, name: "Desk Lamp",                   category: "Lighting",    stock: 11, price: "$45.00",  badge: "New",  emoji: "🔆", bg: "#fffbea" },
  { id: 13, name: "Bookshelf",                   category: "Furniture",   stock: 7,  price: "$189.00", badge: "Used", emoji: "📚", bg: "#f3f4f6" },
  { id: 14, name: "Coffee Maker",                category: "Kitchen",     stock: 9,  price: "$74.99",  badge: "Sale", emoji: "☕", bg: "#fdf4e7" },
  { id: 15, name: "Whiteboard",                  category: "Office",      stock: 6,  price: "$64.00",  badge: "New",  emoji: "🗒️", bg: "#eefaf4" },
  { id: 16, name: "Desk Organiser",              category: "Office",      stock: 14, price: "$38.00",  badge: "New",  emoji: "🗂️", bg: "#f0f4ff" },
  { id: 17, name: "Filing Cabinet",              category: "Furniture",   stock: 4,  price: "$139.00", badge: "New",  emoji: "🗄️", bg: "#f3f4f6" },
  { id: 18, name: "Plant Pot Set",               category: "Decor",       stock: 17, price: "$24.00",  badge: "New",  emoji: "🪣", bg: "#eefaf4" },
  { id: 19, name: "Air Purifier",                category: "Home",        stock: 8,  price: "$119.00", badge: "New",  emoji: "💨", bg: "#eef6ff" },
  { id: 20, name: "LED Strip Lights",            category: "Lighting",    stock: 25, price: "$29.00",  badge: "Sale", emoji: "💡", bg: "#fffbea" },
  { id: 21, name: "Mini Fridge",                 category: "Kitchen",     stock: 5,  price: "$199.00", badge: "New",  emoji: "🧊", bg: "#eef6ff" },
];

export const badgeClass: Record<string, string> = {
  New:  "badge-new",
  Sale: "badge-sale",
  Used: "badge-used",
};