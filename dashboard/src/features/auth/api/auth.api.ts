import { api } from "@/api/client";
import type {
  AuthResponse,
  CurrentUserResponse,
  LoginCredentials,
  ResetPasswordPayload,
  ResetPasswordResponse,
  SendOtpPayload,
  SendOtpResponse,
  VerifyOtpPayload,
  VerifyOtpResponse,
} from "../types/auth.type";
//  Login
export const login = (credentials: LoginCredentials) =>
  api.post<never, AuthResponse>("/auth/login", credentials);
// me
export const getCurrentUser = () =>
  api.get<never, CurrentUserResponse>("/auth/me");
// logout
export const logout = () => api.post<never, { success: true }>("/auth/logout");
// Forgot password floe
export const verifyOtp = (payload: VerifyOtpPayload) =>
  api.post<never, VerifyOtpResponse>("/auth/verify-reset-otp", payload);

export const sendOtp = (payload: SendOtpPayload) =>
  api.post<never, SendOtpResponse>("/auth/forgot-password", payload);

export const resetPassword = (payload: ResetPasswordPayload) =>
  api.post<never, ResetPasswordResponse>("/auth/reset-password", payload);