export const storeItems = [
  { id: 1, name: "A4 Copy Paper (ream)", category: "Stationery", quantity: 120, reorderThreshold: 40, location: "Store Room A" },
  { id: 2, name: "HP 85A Toner Cartridge", category: "Consumables", quantity: 6, reorderThreshold: 8, location: "Store Room A" },
  { id: 3, name: "USB Keyboard", category: "Equipment", quantity: 15, reorderThreshold: 5, location: "Store Room B" },
  { id: 4, name: "Optical Mouse", category: "Equipment", quantity: 0, reorderThreshold: 5, location: "Store Room B" },
  { id: 5, name: "HDMI Cable (2m)", category: "Accessories", quantity: 22, reorderThreshold: 10, location: "Store Room B" },
  { id: 6, name: "Network Cable Cat6 (box)", category: "Accessories", quantity: 3, reorderThreshold: 4, location: "Store Room C" },
  { id: 7, name: "8GB DDR4 RAM Module", category: "Equipment", quantity: 9, reorderThreshold: 3, location: "Store Room C" },
  { id: 8, name: "Whiteboard Markers (pack)", category: "Stationery", quantity: 35, reorderThreshold: 15, location: "Store Room A" },
];

export function getStockStatus(item) {
  if (item.quantity === 0) return "out";
  if (item.quantity <= item.reorderThreshold) return "low";
  return "in";
}

export const stockStatusLabels = {
  in: "In stock",
  low: "Low stock",
  out: "Out of stock",
};

export const initialTransactions = [
  { id: 1, type: "receive", itemId: 1, quantity: 100, party: "Ceylon Stationers", date: "2026-11-20", note: "PO-2026-114" },
  { id: 2, type: "issue", itemId: 2, quantity: 4, party: "Legal Division", date: "2026-11-24", note: "Monthly printing" },
  { id: 3, type: "issue", itemId: 3, quantity: 5, party: "Administration", date: "2026-11-25", note: "New staff desks" },
];