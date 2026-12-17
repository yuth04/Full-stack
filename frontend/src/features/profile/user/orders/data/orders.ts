import type { Order, OrderSummary } from "../types";

const ORDERS: Order[] = [
  {
    id: "ORD-1042",
    date: "Dec 12, 2024",
    status: "Delivered",
    total: "$129.00",
    items: [
      { name: "Wireless Headphones", qty: 1, price: "$89.00" },
      { name: "USB-C Cable", qty: 2, price: "$20.00" },
    ],
    address: "123 Main St, New York, NY 10001",
    payment: "Visa •••• 4242",
  },
  {
    id: "ORD-1039",
    date: "Dec 8, 2024",
    status: "Shipped",
    total: "$54.90",
    items: [{ name: "Running Shoes", qty: 1, price: "$54.90" }],
    address: "123 Main St, New York, NY 10001",
    payment: "Visa •••• 4242",
  },
  {
    id: "ORD-1031",
    date: "Dec 1, 2024",
    status: "Processing",
    total: "$219.50",
    items: [
      { name: "Smart Watch", qty: 1, price: "$199.50" },
      { name: "Screen Protector", qty: 1, price: "$20.00" },
    ],
    address: "123 Main St, New York, NY 10001",
    payment: "Mastercard •••• 8888",
  },
  {
    id: "ORD-1024",
    date: "Nov 24, 2024",
    status: "Delivered",
    total: "$89.99",
    items: [
      { name: "Backpack", qty: 1, price: "$69.99" },
      { name: "Water Bottle", qty: 1, price: "$20.00" },
    ],
    address: "123 Main St, New York, NY 10001",
    payment: "Visa •••• 4242",
  },
  {
    id: "ORD-1019",
    date: "Nov 18, 2024",
    status: "Cancelled",
    total: "$34.50",
    items: [{ name: "Phone Case", qty: 1, price: "$34.50" }],
    address: "123 Main St, New York, NY 10001",
    payment: "PayPal",
  },
];

// Replace with DB query in real app
export async function getOrders(): Promise<OrderSummary[]> {
  return ORDERS.map(({ items, address, payment, ...rest }) => ({
    ...rest,
    itemCount: items.reduce((sum, i) => sum + i.qty, 0),
  }));
}

export async function getOrderById(id: string): Promise<Order | null> {
  return ORDERS.find((o) => o.id === id) ?? null;
}