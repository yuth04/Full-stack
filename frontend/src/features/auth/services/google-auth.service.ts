import api from "@/api/client";
import { GoogleAuthResponse } from "../types/auth.types";

// export const googleAuthService = {
//   async authenticate(credential: string) {
//     const { data } = await api.post<GoogleAuthResponse>("/auth/google", {
//       credential,
//     });

//     return data;
//   },
// };
export const googleAuthService = {
  async authenticate(credential: string) {
    const { data } = await api.post<GoogleAuthResponse>("/auth/google", {
      credential,
    });
    if (data?.data?.token) {
      localStorage.setItem("auth_token", data.data.token);
    }
    return data;
  },
};
