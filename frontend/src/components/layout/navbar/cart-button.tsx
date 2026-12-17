"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useCartStore } from "@/features/shop/cart/store/cart.store";

export function CartButton() {
  const [mounted, setMounted] = useState(false);

  const count = useCartStore((state) =>
    state.items.reduce((sum, i) => sum + i.quantity, 0),
  );

  useEffect(() => {
    setMounted(true);
  }, []);

  return (
    <Button
      variant="ghost"
      size="icon"
      className="relative rounded-full"
    >
      <Link href="/cart" aria-label="Cart">
        <ShoppingCart className="size-5" />

        {mounted && count > 0 && (
          <Badge className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary p-0 text-[10px] font-bold">
            {count > 99 ? "99+" : count}
          </Badge>
        )}

        <span className="sr-only">Cart</span>
      </Link>
    </Button>
  );
}