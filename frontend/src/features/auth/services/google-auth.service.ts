import api from "@/api/client";

export interface GoogleAuthResponse {
  success: boolean;
  message: string;
  data: {
    token: string;
    user: {
      id: number;
      firstName: string;
      lastName: string;
      email: string;
      role: {
        id: number;
        name: string;
      };
      permissions: string[];
    };
  };
}

export const googleAuthService = {
  async authenticate(credential: string) {
    const { data } = await api.post<GoogleAuthResponse>("/auth/google", {
      credential,
    });

    return data;
  },
};
