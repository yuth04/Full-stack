"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCategories } from "@/features/catalog/hooks/useCategories";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const PRODUCT_ITEMS = [
  { name: "All Products", href: "/products" },
  { name: "New Arrivals", href: "/products?sort=newest" },
];

const EASE_60FPS = [0.16, 1, 0.3, 1] as const;

const INDICATOR_SPRING = {
  type: "spring",
  stiffness: 500,
  damping: 38,
  mass: 0.7,
} as const;

export function DesktopNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [openMenu, setOpenMenu] = React.useState<string | null>(null);
  const closeTimeout = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const { data: categories } = useCategories();

  const handleEnter = (name: string) => {
    if (closeTimeout.current) {
      clearTimeout(closeTimeout.current);
      closeTimeout.current = null;
    }
    setOpenMenu(name);
  };

  const handleLeave = () => {
    if (closeTimeout.current) clearTimeout(closeTimeout.current);
    closeTimeout.current = setTimeout(() => setOpenMenu(null), 130);
  };

  React.useEffect(() => {
    return () => {
      if (closeTimeout.current) clearTimeout(closeTimeout.current);
    };
  }, []);

  const currentSort = searchParams.get("sort");

  const NAV_LINKS = React.useMemo(
    () => [
      { name: "Home", href: "/" },
      {
        name: "Product",
        href: "/products",
        hasDropdown: true,
        items: PRODUCT_ITEMS,
      },
      {
        name: "Categories",
        href: "/categories",
        hasDropdown: true,
        items: (categories ?? []).map((c) => ({
          name: c.name,
          href: `/categories/${c.slug}`,
        })),
      },
      { name: "Deals", href: "/products?sort=discount" },
      { name: "About", href: "/about" },
    ],
    [categories],
  );

  return (
    <nav className="hidden items-center gap-8 lg:flex">
      {NAV_LINKS.map((link) => {
        const isDealsActive =
          link.name === "Deals" &&
          pathname === "/products" &&
          currentSort === "discount";

        const isProductActive =
          link.name === "Product" &&
          pathname.startsWith("/products") &&
          currentSort !== "discount";

        const isActive =
          link.name === "Deals"
            ? isDealsActive
            : link.name === "Product"
              ? isProductActive
              : pathname === link.href ||
                (link.href !== "/" && pathname.startsWith(link.href));

        const linkClass = cn(
          "relative flex items-center gap-1 py-1 text-sm font-medium transition-colors duration-150 hover:text-foreground",
          isActive ? "text-foreground" : "text-foreground/60",
        );

        const content = (
          <>
            <span>{link.name}</span>
            {link.hasDropdown && (
              <ChevronDown
                className={cn(
                  "size-3.5 stroke-[2.5] transition-transform duration-150 will-change-transform",
                  openMenu === link.name && "rotate-180",
                )}
              />
            )}
            {isActive && (
              <motion.div
                layoutId="navbar-indicator"
                transition={INDICATOR_SPRING}
                className="absolute -bottom-1 left-0 right-0 h-0.5 rounded-full bg-primary will-change-transform"
              />
            )}
          </>
        );

        if (!link.hasDropdown) {
          return (
            <motion.div
              key={link.name}
              whileTap={{ scale: 0.96 }}
              transition={{ duration: 0.12, ease: EASE_60FPS }}
              className="will-change-transform"
            >
              <Link href={link.href} className={linkClass}>
                {content}
              </Link>
            </motion.div>
          );
        }

        const isTwoCol = (link.items?.length ?? 0) > 3;

        return (
          <div
            key={link.name}
            className="relative"
            onMouseEnter={() => handleEnter(link.name)}
            onMouseLeave={handleLeave}
          >
            <DropdownMenu
              open={openMenu === link.name}
              onOpenChange={(open) => setOpenMenu(open ? link.name : null)}
            >
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    className={cn(
                      linkClass,
                      "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
                    )}
                  />
                }
              >
                {content}
              </DropdownMenuTrigger>

              <DropdownMenuContent
                align="start"
                sideOffset={8}
                onMouseEnter={() => handleEnter(link.name)}
                onMouseLeave={handleLeave}
                className={cn(
                  "rounded-xl border-border/70 bg-popover/95 p-2 shadow-md backdrop-blur-md",
                  isTwoCol ? "grid w-88 grid-cols-2 gap-1" : "w-48",
                )}
              >
                {link.items?.map((item) => (
                  <DropdownMenuItem
                    key={item.name}
                    onClick={() => setOpenMenu(null)}
                    render={
                      <Link
                        href={item.href}
                        className="flex w-full cursor-pointer items-center truncate rounded-lg px-3 py-2 text-sm text-foreground/80 transition-[color,background-color,transform] duration-150 hover:translate-x-0.5 hover:text-foreground"
                      />
                    }
                  >
                    {item.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      })}
    </nav>
  );
}