import { useMutation, useQueryClient } from "@tanstack/react-query";
import { googleAuthService } from "../services/google-auth.service";
import { authKeys } from "../lib/auth.key";

export function useGoogleAuth() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (credential: string) =>
      googleAuthService.authenticate(credential),
    onSuccess: async (res) => {
      if (res?.data?.user) {
        queryClient.setQueryData(authKeys.me(), res);
      }
      await queryClient.invalidateQueries({ queryKey: authKeys.me() });
    },
  });
}
