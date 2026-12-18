"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

type SafeImageProps = Omit<ImageProps, "src" | "alt"> & {
  src?: string | null;
  alt: string;
  fallbackText?: string;
};

export function SafeImage({
  src,
  alt,
  fallbackText,
  ...props
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-full w-full items-center justify-center bg-muted text-xs font-bold text-muted-foreground">
        {(fallbackText ?? alt ?? "?").slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return <Image src={src} alt={alt} onError={() => setFailed(true)} {...props} />;
}