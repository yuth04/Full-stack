import { useQuery } from "@tanstack/react-query";
import { fetchUsers } from "../api/user.api";
import { userKeys } from "../lib/query-keys";

export function useUsers(page: number, limit: number) {
  return useQuery({
    queryKey: userKeys.list(page, limit),
    queryFn: () => fetchUsers(page, limit),
    staleTime: 30_000,
  });
}