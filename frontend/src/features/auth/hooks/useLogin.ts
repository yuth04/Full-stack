import { useMutation, useQueryClient } from "@tanstack/react-query";
import { authService} from "../services/auth.service";
import { authKeys } from "@/features/lib/auth.key";
import { useRouter } from "next/navigation";
import { LoginPayload } from "../types/auth.types";

export function useLogin() {
  const router = useRouter();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: LoginPayload) => authService.login(payload),
    onSuccess: (user) => {
      queryClient.setQueryData(authKeys.me(), user);
      router.replace("/");
      router.refresh();
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
  });
}

