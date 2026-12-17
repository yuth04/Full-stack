import axios from "axios";
import api from "@/api/client";
import type {
  AuthUser,
  LoginPayload,
  RegisterOtpResponse,
  RegisterPayload,
  VerifyRegisterOtpPayload,
  VerifyRegisterOtpResponse,
} from "../types/auth.types";

function normalizeUser(raw: any): AuthUser {
  const u = raw?.user ?? raw?.data?.user ?? raw?.data ?? raw;

  return {
    id: u?.id,
    firstName: u?.firstName ?? u?.first_name ?? u?.name?.split(" ")[0] ?? "",
    lastName:
      u?.lastName ??
      u?.last_name ??
      u?.name?.split(" ").slice(1).join(" ") ??
      "",
    email: u?.email ?? "",
    role: u?.role,
  };
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthUser> {
    const { data } = await api.post("/auth/login", payload);
    return normalizeUser(data);
  },

  // Step 1: Request registration OTP
  async register(payload: RegisterPayload): Promise<RegisterOtpResponse> {
    const { data } = await api.post("/auth/register", payload);
    return data.data;
  },

  // Step 2: Verify OTP and create account
  async verifyRegisterOtp(
    payload: VerifyRegisterOtpPayload,
  ): Promise<VerifyRegisterOtpResponse> {
    const { data } = await api.post("/auth/register/verify-otp", payload);

    return data;
  },

  async me(): Promise<AuthUser | null> {
    try {
      const { data } = await api.get("/auth/me");
      return normalizeUser(data);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 401) {
        return null;
      }

      throw error;
    }
  },

  async logout(): Promise<void> {
    try {
      await api.post("/auth/logout");
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        return;
      }
      throw err;
    }
  },
};
