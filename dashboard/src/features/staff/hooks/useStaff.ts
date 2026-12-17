import { useQuery } from "@tanstack/react-query";
import { fetchStaff } from "../api/staff.api";
import { staffKeys } from "../lib/query-keys";

export function useStaff(page: number, limit: number) {
  return useQuery({
    queryKey: staffKeys.list(page, limit),
    queryFn: () => fetchStaff(page, limit),
    staleTime: 30_000,
  });
}
