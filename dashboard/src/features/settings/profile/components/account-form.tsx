"use client";

import { useEffect, useMemo, useState } from "react";
import { ProfileCard } from "./profile-card";
import { PasswordCard } from "./password-card";
import { DangerZoneCard } from "./danger-zone-card";
import {
  useProfile,
  useUpdateProfile,
  useUpdateAvatar,
  useDeleteAvatar,
} from "@/features/settings/profile/hooks/useProfile";
import { useAuth } from "@/features/auth/components/AuthProvider";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export function AccountForm() {
  const { data: profile, error } = useProfile();
  const updateProfile = useUpdateProfile();
  const updateAvatar = useUpdateAvatar();
  const deleteAvatar = useDeleteAvatar();
  const { user } = useAuth();

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile) return;
    setFirstName(profile.firstName ?? "");
    setLastName(profile.lastName ?? "");
    setPhone(profile.phone ?? "");
  }, [profile]);

  const initials =
    `${profile?.firstName?.[0] ?? ""}${profile?.lastName?.[0] ?? ""}`.toUpperCase() ||
    "U";

  const canSave = useMemo(() => {
    const origFirst = profile?.firstName ?? "";
    const origLast = profile?.lastName ?? "";
    const origPhone = profile?.phone ?? "";

    return (
      firstName.trim() !== origFirst.trim() ||
      lastName.trim() !== origLast.trim() ||
      phone.trim() !== origPhone.trim()
    );
  }, [
    firstName,
    lastName,
    phone,
    profile?.firstName,
    profile?.lastName,
    profile?.phone,
  ]);

  const saving =
    updateProfile.isPending || updateAvatar.isPending || deleteAvatar.isPending;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    setFormError(null);
    updateProfile.mutate(
      { firstName, lastName, phone },
      {
        onError: (err) =>
          setFormError(err instanceof Error ? err.message : "Failed to save"),
      },
    );
  };

  const handleAvatarSelect = (file: File) => {
    setFormError(null);
    if (file.size > MAX_AVATAR_BYTES) {
      setFormError("Image must be 2MB or smaller.");
      return;
    }
    if (!ALLOWED_TYPES.includes(file.type)) {
      setFormError("Only JPG, PNG, and WEBP images are allowed.");
      return;
    }
    updateAvatar.mutate(file, {
      onError: (err) =>
        setFormError(
          err instanceof Error ? err.message : "Failed to upload avatar",
        ),
    });
  };

  const handleDeleteAvatar = () => {
    setFormError(null);
    deleteAvatar.mutate(undefined, {
      onError: (err) =>
        setFormError(
          err instanceof Error ? err.message : "Failed to remove avatar",
        ),
    });
  };

  if (error) {
    return (
      <p className="text-sm text-destructive">
        {error instanceof Error ? error.message : "Failed to load profile"}
      </p>
    );
  }

  const errorMessage =
    formError ??
    (updateProfile.error instanceof Error
      ? updateProfile.error.message
      : null) ??
    (updateAvatar.error instanceof Error ? updateAvatar.error.message : null) ??
    (deleteAvatar.error instanceof Error ? deleteAvatar.error.message : null);

  return (
    <div className="space-y-6">
      {errorMessage && (
        <p className="text-sm text-destructive" role="alert">
          {errorMessage}
        </p>
      )}

      <form onSubmit={handleSave}>
        <ProfileCard
          firstName={firstName}
          lastName={lastName}
          phone={phone}
          email={profile?.email || user?.email || ""}
          avatar={profile?.avatar ?? undefined}
          initials={initials}
          saving={saving}
          canSave={canSave}
          onFirstNameChange={setFirstName}
          onLastNameChange={setLastName}
          onPhoneChange={setPhone}
          onAvatarSelect={handleAvatarSelect}
          onAvatarDelete={profile?.avatar ? handleDeleteAvatar : undefined}
        />
      </form>

      <PasswordCard />
      <DangerZoneCard />
    </div>
  );
}
