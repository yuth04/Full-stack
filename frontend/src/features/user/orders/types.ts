export type OrderStatus = "Delivered" | "Shipped" | "Processing" | "Cancelled";

export type OrderItem = {
  name: string;
  qty: number;
  price: string;
};

export type Order = {
  id: string;
  date: string;
  total: string;
  status: OrderStatus;
  items: OrderItem[];
  address: string;
  payment: string;
};

export type OrderSummary = Pick<Order, "id" | "date" | "total" | "status"> & {
  itemCount: number;
};