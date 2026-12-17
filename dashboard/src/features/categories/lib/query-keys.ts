export const categoryKeys = {
  all: ["categories"] as const,
  options: () => [...categoryKeys.all, "options"] as const,
  lists: () => [...categoryKeys.all, "list"] as const,
  list: (page: number, limit: number, search: string) =>
    [...categoryKeys.lists(), { page, limit, search }] as const,
  details: () => [...categoryKeys.all, "detail"] as const,
  detail: (id: number) => [...categoryKeys.details(), id] as const,
};
