"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

export function useProductListState() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = Math.max(1, Number(searchParams.get("page") ?? 1));
  const limit = 12;

  const search = searchParams.get("q") ?? "";
  const sort = searchParams.get("sort") ?? "newest";

  const category = searchParams.get("category") ?? undefined;
  const brand = searchParams.get("brand") ?? undefined;
  const price = searchParams.get("price") ?? "";

  const [debouncedSearch, setDebouncedSearch] = useState(search);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (debouncedSearch !== search) {
        updateParams({ q: search, page: 1 }, true);
      }
      setDebouncedSearch(search);
    }, 400);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  function updateParams(
    updates: Record<string, string | number | undefined | null>,
    replace = false,
  ) {
    const params = new URLSearchParams(searchParams.toString());

    Object.entries(updates).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") {
        params.delete(key);
      } else {
        params.set(key, String(value));
      }
    });

    const qs = params.toString();
    const url = qs ? `${pathname}?${qs}` : pathname;

    if (replace) {
      router.replace(url, { scroll: false });
    } else {
      router.push(url, { scroll: false });
    }
  }

  const setPage = (newPage: number) => updateParams({ page: newPage });
  const setSearch = (value: string) => {
    setDebouncedSearch(value);
    updateParams({ q: value, page: 1 }, true);
  };
  const setSort = (value: string) => updateParams({ sort: value, page: 1 });

  const setCategory = (slug?: string) =>
    updateParams({ category: slug, page: 1 });

  const setBrand = (slug?: string) => updateParams({ brand: slug, page: 1 });

  const setPrice = (value?: string) => updateParams({ price: value, page: 1 });

  const reset = () => {
    setDebouncedSearch("");
    router.push(pathname, { scroll: false });
  };

  return {
    page,
    limit,
    search,
    sort,
    debouncedSearch,
    category,
    brand,
    price,
    setPage,
    setSearch,
    setSort,
    setCategory,
    setBrand,
    setPrice,
    reset,
  };
}
