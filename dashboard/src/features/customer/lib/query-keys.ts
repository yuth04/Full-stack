import type { FetchCustomersParams } from "../types/customer.types";

export const customerKeys = {
  all: ["customers"] as const,
  list: (params: FetchCustomersParams) =>
    [...customerKeys.all, "list", params] as const,
  detail: (id: number) => [...customerKeys.all, "detail", id] as const,
};
