export const posKeys = {
  all: ["pos"] as const,
  warehouses: () => [...posKeys.all, "warehouses"] as const,
  catalog: (
    warehouseId?: number,
    locationId?: number | null,
    categoryId?: number,
    search?: string,
    page?: number,
  ) =>
    [...posKeys.all, "catalog", {
      warehouseId,
      locationId: locationId ?? "none",
      categoryId,
      search: search ?? "",
      page: page ?? 1,
    }] as const,
  customers: (search: string) => [...posKeys.all, "customers", search] as const,
};
