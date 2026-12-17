"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Heart } from "lucide-react";
import { useWishlistStore } from "@/features/shop/wishlist/store/wishlist.store";

export function WishlistNavButton() {
  const [mounted, setMounted] = useState(false);

  const count = useWishlistStore((state) => state.items.length);

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Link
      href="/wishlist"
      aria-label="Wishlist"
      className="relative inline-flex size-10 items-center justify-center rounded-full hover:bg-muted"
    >
      <Heart className="size-5" />

      {mounted && count > 0 && (
        <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}