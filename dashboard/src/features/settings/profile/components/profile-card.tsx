"use client";

import { Loader2, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { AvatarUploader } from "./avatar-uploader";

interface ProfileCardProps {
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
  initials: string;
  phone?: string;
  saving: boolean;
  canSave?: boolean;
  onFirstNameChange: (v: string) => void;
  onLastNameChange: (v: string) => void;
  onPhoneChange?: (v: string) => void;
  onAvatarSelect?: (file: File) => void;
  onAvatarDelete?: () => void;
}

export function ProfileCard({
  firstName,
  lastName,
  email,
  avatar,
  initials,
  saving,
  canSave = true,
  phone,
  onFirstNameChange,
  onLastNameChange,
  onPhoneChange,
  onAvatarSelect,
  onAvatarDelete,
}: ProfileCardProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Profile</CardTitle>
        <CardDescription>
          This is how others will see you on the platform.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <AvatarUploader
            src={avatar}
            alt={firstName}
            initials={initials}
            disabled={saving}
            onFileSelect={onAvatarSelect}
          />
          {onAvatarDelete && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onAvatarDelete}
              disabled={saving}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Remove photo
            </Button>
          )}
        </div>

        <Separator />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="firstName">First name</Label>
            <Input
              id="firstName"
              value={firstName}
              onChange={(e) => onFirstNameChange(e.target.value)}
              disabled={saving}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="lastName">Last name</Label>
            <Input
              id="lastName"
              value={lastName}
              onChange={(e) => onLastNameChange(e.target.value)}
              disabled={saving}
              required
            />
          </div>

          <div className="space-y-2 hover:cursor-not-allowed">
            <Label htmlFor="email">Email address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              readOnly
              disabled
              className="bg-muted"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              type="tel"
              value={phone ?? ""}
              onChange={(e) => onPhoneChange?.(e.target.value)}
              disabled={saving}
              placeholder="Enter your phone number"
            />
          </div>
        </div>
      </CardContent>
      <CardFooter className="justify-end border-t bg-muted/30">
        <Button
          type="submit"
          className="h-10 bg-blue-600 dark:text-white hover:bg-blue-700"
          disabled={saving || !canSave}
        >
          {saving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save changes
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
