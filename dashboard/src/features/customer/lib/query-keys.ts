export const customerKeys = {
  all: ["customers"] as const,
  list: (params: { page?: number; limit?: number; search?: string }) =>
    [...customerKeys.all, "list", params] as const,
  detail: (id: number) => [...customerKeys.all, "detail", id] as const,
};