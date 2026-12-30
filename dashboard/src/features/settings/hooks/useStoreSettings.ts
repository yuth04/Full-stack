"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { api } from "@/api/client";
import type { StoreSettings } from "../types/settings.type";

export function useStoreSettings() {
  return useQuery({
    queryKey: ["store-settings"],
    queryFn: () =>
      api.get<never, { success: boolean; data: StoreSettings }>(
        "/settings/store",
      ),
  });
}

export function useUpdateStoreSettings() {
  return useMutation({
    mutationFn: (payload: Partial<StoreSettings>) =>
      api.patch<never, { success: boolean; data: StoreSettings }>(
        "/settings/store",
        payload,
      ),
  });
}
