import { api } from "@/api/client";
import type {
  AuthResponse,
  CurrentUserResponse,
  LoginCredentials,
} from "../types/auth.type";

export const login = (credentials: LoginCredentials) =>
  api.post<never, AuthResponse>("/auth/login", credentials);

export const getCurrentUser = () =>
  api.get<never, CurrentUserResponse>("/auth/me");

export const logout = () => api.post<never, { success: true }>("/auth/logout");
