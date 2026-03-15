export interface VendorItem {
  itemId: number;
  itemName: string;
  vendorPrice: string;
  resellPrice: string;
}

export interface Vendor {
  id: number;
  name: string;
  contactName: string;
  contactEmail: string;
  phone: string;
  items: VendorItem[];
}

export const vendors: Vendor[] = [
  {
    id: 1,
    name: "OfficeWorld Supplies",
    contactName: "Sarah Mitchell",
    contactEmail: "email@email.com",
    phone: "555-010-0001",
    items: [
      { itemId: 1,  itemName: "Ergonomic Chair", vendorPrice: "$120.00", resellPrice: "$249.00" },
      { itemId: 9,  itemName: "Standing Desk",   vendorPrice: "$280.00", resellPrice: "$599.00" },
      { itemId: 13, itemName: "Bookshelf",        vendorPrice: "$75.00",  resellPrice: "$189.00" },
    ],
  },
  {
    id: 2,
    name: "TechDistro Inc",
    contactName: "James Reeder",
    contactEmail: "email@email.com",
    phone: "555-010-0002",
    items: [
      { itemId: 2,  itemName: "Laptop Stand",       vendorPrice: "$22.00", resellPrice: "$59.99"  },
      { itemId: 7,  itemName: "Mechanical Keyboard", vendorPrice: "$55.00", resellPrice: "$129.00" },
      { itemId: 11, itemName: "USB-C Hub",           vendorPrice: "$14.00", resellPrice: "$39.99"  },
    ],
  },
  {
    id: 3,
    name: "HomeGoods Co",
    contactName: "Paula Tran",
    contactEmail: "email@email.com",
    phone: "555-010-0003",
    items: [
      { itemId: 3,  itemName: "Storage Box Set", vendorPrice: "$12.00", resellPrice: "$34.00" },
      { itemId: 16, itemName: "Desk Organiser",  vendorPrice: "$15.00", resellPrice: "$38.00" },
      { itemId: 17, itemName: "Filing Cabinet",  vendorPrice: "$60.00", resellPrice: "$139.00" },
    ],
  },
  {
    id: 4,
    name: "AudioPro Wholesale",
    contactName: "Derek Osman",
    contactEmail: "email@email.com",
    phone: "555-010-0004",
    items: [
      { itemId: 5,  itemName: "Noise Cancelling Headphones", vendorPrice: "$85.00", resellPrice: "$179.00" },
      { itemId: 10, itemName: "Webcam HD",                   vendorPrice: "$35.00", resellPrice: "$89.00"  },
      { itemId: 8,  itemName: "Wireless Mouse",              vendorPrice: "$18.00", resellPrice: "$49.00"  },
    ],
  },
  {
    id: 5,
    name: "GreenLeaf Trading",
    contactName: "Amy Nguyen",
    contactEmail: "email@email.com",
    phone: "555-010-0005",
    items: [
      { itemId: 6,  itemName: "Desk Plant",      vendorPrice: "$7.00",  resellPrice: "$18.00" },
      { itemId: 18, itemName: "Plant Pot Set",   vendorPrice: "$9.00",  resellPrice: "$24.00" },
      { itemId: 19, itemName: "Air Purifier",    vendorPrice: "$55.00", resellPrice: "$119.00" },
    ],
  },
  {
    id: 6,
    name: "BrightLights Ltd",
    contactName: "Tom Gallagher",
    contactEmail: "email@email.com",
    phone: "555-010-0006",
    items: [
      { itemId: 12, itemName: "Desk Lamp",       vendorPrice: "$18.00",  resellPrice: "$45.00"  },
      { itemId: 4,  itemName: '27" Monitor',     vendorPrice: "$210.00", resellPrice: "$399.00" },
      { itemId: 20, itemName: "LED Strip Lights", vendorPrice: "$12.00", resellPrice: "$29.00"  },
    ],
  },
  {
    id: 7,
    name: "KitchenSource Direct",
    contactName: "Rachel Kim",
    contactEmail: "email@email.com",
    phone: "555-010-0007",
    items: [
      { itemId: 14, itemName: "Coffee Maker",   vendorPrice: "$30.00", resellPrice: "$74.99"  },
      { itemId: 15, itemName: "Whiteboard",     vendorPrice: "$25.00", resellPrice: "$64.00"  },
      { itemId: 21, itemName: "Mini Fridge",    vendorPrice: "$95.00", resellPrice: "$199.00" },
    ],
  },
];