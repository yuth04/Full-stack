"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getProfile,
  updateProfile,
  updateAvatar,
  deleteAvatar,
  changePassword,
} from "../api/profile.api";
import type {
  ChangePasswordInput,
  Profile,
  UpdateProfileInput,
} from "../types/profile.types";
import { useAuth } from "@/features/auth/components/AuthProvider";
import { profileKeys } from "../lib/query-keys";
import { toast } from "@/components/ui/toast";

let toastIdCounter = 0;
const nextToastId = () => `profile-toast-${++toastIdCounter}`;

export function useProfile() {
  return useQuery({
    queryKey: profileKeys.me(),
    queryFn: getProfile,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUpdateProfile() {
  const qc = useQueryClient();
  const { updateUser } = useAuth();

  return useMutation({
    mutationFn: (input: UpdateProfileInput) => updateProfile(input),
    onSuccess: (updated) => {
      qc.setQueryData<Profile>(profileKeys.me(), (prev) =>
        prev ? { ...prev, ...updated } : updated,
      );
      updateUser({
        firstName: updated.firstName,
        lastName: updated.lastName,
        phone: updated.phone ?? undefined,
      });
      toast.add({
        type: "success",
        description: "Profile updated successfully.",
      });
    },
  });
}
export function useUpdateAvatar() {
  const qc = useQueryClient();
  const { updateUser } = useAuth();

  return useMutation({
    mutationFn: (file: File) => updateAvatar(file),
    onMutate: () => {
      const id = nextToastId();
      toast.add({
        id,
        type: "loading",
        description: "Uploading avatar…",
      });
      return { toastId: id };
    },
    onSuccess: (updated, _file, ctx) => {
      qc.setQueryData<Profile>(profileKeys.me(), (prev) =>
        prev ? { ...prev, ...updated } : updated,
      );
      updateUser({ avatar: updated.avatar ?? null });
      toast.update(ctx?.toastId ?? "", {
        type: "success",
        description: "Avatar updated successfully.",
      });
    },
    onError: (err, _file, ctx) => {
      toast.update(ctx?.toastId ?? "", {
        type: "error",
        description:
          err instanceof Error ? err.message : "Failed to update avatar.",
      });
    },
  });
}

export function useDeleteAvatar() {
  const qc = useQueryClient();
  const { updateUser } = useAuth();

  return useMutation({
    mutationFn: deleteAvatar,
    onMutate: () => {
      const id = nextToastId();
      toast.add({
        id,
        type: "loading",
        description: "Removing avatar…",
      });
      return { toastId: id };
    },
    onSuccess: (updated, _void, ctx) => {
      qc.setQueryData<Profile>(profileKeys.me(), (prev) =>
        prev ? { ...prev, ...updated } : updated,
      );
      updateUser({ avatar: updated.avatar ?? null });
      toast.update(ctx?.toastId ?? "", {
        type: "success",
        description: "Avatar removed successfully.",
      });
    },
    onError: (err, _void, ctx) => {
      toast.update(ctx?.toastId ?? "", {
        type: "error",
        description:
          err instanceof Error ? err.message : "Failed to remove avatar.",
      });
    },
  });
}
export function useChangePassword() {
  return useMutation({
    mutationFn: (input: ChangePasswordInput) => changePassword(input),
    onSuccess: () => {
      toast.add({
        type: "success",
        description: "Password updated successfully.",
      });
    },
    onError: (err) => {
      toast.add({
        type: "error",
        description:
          err instanceof Error ? err.message : "Failed to update password.",
      });
    },
  });
}
