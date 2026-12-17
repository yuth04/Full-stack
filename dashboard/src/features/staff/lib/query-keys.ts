export const staffKeys = {
  all: ["staff"] as const,
  lists: () => [...staffKeys.all, "list"] as const,
  list: (page: number, limit: number) =>
    [...staffKeys.lists(), { page, limit }] as const,
};
