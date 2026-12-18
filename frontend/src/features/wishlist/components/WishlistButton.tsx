"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useWishlistStore } from "../store/wishlist.store";
import { toast } from "@/components/ui/toast";
import type { Product } from "@/features/shop/products/types/product.types";
export type WishlistItem = Product;
interface WishlistButtonProps {
  product: Product;
  className?: string;
  size?: "sm" | "default" | "lg" | "icon";
  variant?: "default" | "secondary" | "ghost" | "outline";
}

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

export function WishlistButton({
  product,
  className = "",
  size = "icon",
  variant = "secondary",
}: WishlistButtonProps) {
  const [mounted, setMounted] = useState(false);

  const toggleItem = useWishlistStore((state) => state.toggleItem);
  const isInWishlist = useWishlistStore((state) =>
    state.items.some((item) => item.id === product.id),
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  const active = mounted && isInWishlist;

  const handleToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    toggleItem(product);

    if (isInWishlist) {
      toast.add({
        title: "Removed from wishlist",
        description: product.name,
        type: "info",
      });
    } else {
      toast.add({
        title: "Added to wishlist",
        description: product.name,
        type: "success",
      });
    }
  };

  return (
    <motion.div
      whileTap={{ scale: 0.86 }}
      transition={{ duration: 0.14, ease: EASE_60FPS }}
      className="inline-flex will-change-transform"
    >
      <Button
        type="button"
        variant={variant}
        size={size}
        onClick={handleToggle}
        aria-label={
          active
            ? `Remove ${product.name} from wishlist`
            : `Add ${product.name} to wishlist`
        }
        className={className}
      >
        <motion.span
          key={active ? "liked" : "unliked"}
          initial={mounted ? { scale: 0.72 } : false}
          animate={{ scale: 1 }}
          transition={{ duration: 0.22, ease: EASE_60FPS }}
          className="inline-flex items-center justify-center will-change-transform"
        >
          <Heart
            className={`size-4 transition-colors duration-150 ${
              active ? "fill-red-500 text-red-500" : "text-current"
            }`}
          />
        </motion.span>
      </Button>
    </motion.div>
  );
}