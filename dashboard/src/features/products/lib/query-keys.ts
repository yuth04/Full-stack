export const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,

  list: (
    page: number,
    limit: number,
    categoryId?: number,
    brandId?: number,
    search?: string,
  ) =>
    [
      ...productKeys.lists(),
      { page, limit, categoryId, brandId, search },
    ] as const,

  details: () => [...productKeys.all, "detail"] as const,
  detail: (id: number) => [...productKeys.details(), id] as const,
};
