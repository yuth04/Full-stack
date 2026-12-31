"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { buildImageUrl } from "@/api/client";

interface AvatarUploaderProps {
  src?: string | null;
  alt?: string;
  initials: string;
  disabled?: boolean;
  onFileSelect?: (file: File) => void;
}

function resolveAvatar(src?: string | null): string | null {
  if (!src) return null;
  if (/^https?:\/\//i.test(src) || src.startsWith("data:")) return src;
  return buildImageUrl(src);
}

export function AvatarUploader({
  src,
  alt,
  initials,
  disabled,
  onFileSelect,
}: AvatarUploaderProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const resolvedSrc = resolveAvatar(src);

  useEffect(() => {
    if (!previewOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPreviewOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [previewOpen]);

  return (
    <div className="flex items-center gap-4">
      {/* relative wrapper keeps the camera button locked to the avatar */}
      <div className="relative inline-flex shrink-0">
        <Avatar
          className={`h-20 w-20 ${resolvedSrc ? "cursor-pointer" : ""}`}
          onClick={() => resolvedSrc && setPreviewOpen(true)}
          title={resolvedSrc ? "Click to view photo" : undefined}
        >
          {resolvedSrc ? (
            <AvatarImage key={resolvedSrc} src={resolvedSrc} alt={alt} />
          ) : null}
          <AvatarFallback className="text-lg">{initials}</AvatarFallback>
        </Avatar>

        <button
          type="button"
          disabled={disabled}
          onClick={(e) => {
            e.stopPropagation();
            fileRef.current?.click();
          }}
          className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm hover:text-foreground disabled:opacity-50"
          aria-label="Change avatar"
        >
          <Camera className="h-3.5 w-3.5" />
        </button>

        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) onFileSelect?.(file);
            e.target.value = "";
          }}
        />
      </div>

      <div className="space-y-1">
        <p className="text-sm font-medium">Profile photo</p>
        <p className="text-xs text-muted-foreground">
          {resolvedSrc
            ? "Click photo to view. JPG, PNG or WEBP. Max 2MB."
            : "JPG, PNG or WEBP. Max 2MB."}
        </p>
      </div>

      {previewOpen && resolvedSrc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setPreviewOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Avatar preview"
        >
          <div className="relative" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              onClick={() => setPreviewOpen(false)}
              className="absolute -right-2 -top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-white hover:bg-black/90"
              aria-label="Close preview"
            >
              <X className="h-3.5 w-3.5" />
            </button>
            <img
              src={resolvedSrc}
              alt={alt ?? "Avatar"}
              className="h-56 w-56 rounded-lg object-cover shadow-2xl sm:h-64 sm:w-64"
            />
          </div>
        </div>
      )}
    </div>
  );
}
