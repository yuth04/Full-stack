import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_ROUTES = [
  "/dashboard",
  "/products",
  "/categories",
  "/brands",
  "/product-variants",
  "/staff",
  "/roles",
];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get("token")?.value;
  const role = request.cookies.get("role")?.value?.toLowerCase();

  const isAdminRoute = ADMIN_ROUTES.some((route) => pathname.startsWith(route));

  // 1. Protect Admin Routes
  if (isAdminRoute) {
    if (!token) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    if (role !== "admin" && role !== "staff") {
      // Customer (or any non-admin role) -> send to storefront
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  // 2. Login Page Logic
  if (pathname === "/login" && token) {
    if (role === "admin" || role === "staff") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    if (role === "customer") {
      return NextResponse.redirect(new URL("/", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/products/:path*",
    "/categories/:path*",
    "/brands/:path*",
    "/product-variants/:path*",
    "/staff/:path*",
    "/roles/:path*",
    "/login",
  ],
};
