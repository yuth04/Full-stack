import { useMutation, useQueryClient } from "@tanstack/react-query";
import { googleAuthService } from "../services/google-auth.service";

export function useGoogleAuth() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (credentail: string) =>
      googleAuthService.authenticate(credentail),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["auth", "me"],
      });
    },
  });
}
