export const brandKeys = {
  all: ["brands"] as const,
  options: () => [...brandKeys.all, "options"] as const,
  lists: () => [...brandKeys.all, "list"] as const,
  list: (page: number, limit: number, search: string) =>
    [...brandKeys.lists(), { page, limit, search }] as const,
  details: () => [...brandKeys.all, "detail"] as const,
  detail: (id: number) => [...brandKeys.details(), id] as const,
};
