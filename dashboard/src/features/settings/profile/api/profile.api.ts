import { api } from "@/api/client";
import type {
  ChangePasswordInput,
  Profile,
  UpdateProfileInput,
} from "../types/profile.types";
import { ApiSuccess } from "@/types/api";

interface ProfileResponse {
  success: boolean;
  message?: string;
  data: Profile;
}

export async function getProfile(): Promise<Profile> {
  const res = await api.get<never, ProfileResponse>("/profile/me");
  return res.data;
}

export async function updateProfile(
  input: UpdateProfileInput,
): Promise<Profile> {
  const res = await api.patch<never, ProfileResponse>("/profile/me", input);
  return res.data;
}

export async function updateAvatar(file: File): Promise<Profile> {
  const form = new FormData();
  form.append("avatar", file);
  const res = await api.patch<never, ProfileResponse>(
    "/profile/me/avatar",
    form,
  );
  return res.data;
}

export async function deleteAvatar(): Promise<Profile> {
  const res = await api.delete<never, ProfileResponse>("/profile/me/avatar");
  return res.data;
}
export async function changePassword(
  input: ChangePasswordInput,
): Promise<void> {
  await api.patch<never, ApiSuccess<null>>("/profile/me/change-password", input);
}
