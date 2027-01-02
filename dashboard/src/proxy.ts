import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const ADMIN_ROUTES = [
  "/dashboard",
  "/products",
  "/categories",
  "/brands",
  "/product-variants",
  "/inventory",
  "/customers",
  "/users",
  "/staff",
  "/roles",
  "/orders",
  "/pos",
  "/developer",
];

const CUSTOMER_LANDING = "/";
const ADMIN_LANDING = "/dashboard";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const token = request.cookies.get("token")?.value;
  const rawRole = request.cookies.get("role")?.value ?? "";
  const role = rawRole.toLowerCase().replace(/[\s_-]+/g, "");
  const isCustomer = role === "customer";

  const isAdminRoute = ADMIN_ROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`),
  );

  // 1. Protect admin routes
  if (isAdminRoute) {
    if (!token) {
      const url = new URL("/login", request.url);
      url.searchParams.set("next", pathname);
      return NextResponse.redirect(url);
    }

    if (isCustomer) {
      return NextResponse.redirect(new URL(CUSTOMER_LANDING, request.url));
    }
  }

  // 2. Already logged in → kick out of /login
  if (pathname === "/login" && token) {
    if (isCustomer) {
      return NextResponse.redirect(new URL(CUSTOMER_LANDING, request.url));
    }
    return NextResponse.redirect(new URL(ADMIN_LANDING, request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard",
    "/dashboard/:path*",
    "/products",
    "/products/:path*",
    "/categories",
    "/categories/:path*",
    "/brands",
    "/brands/:path*",
    "/product-variants",
    "/laptop-specifications",
    "/laptop-specifications/:path*",
    "/product-variants/:path*",
    "/inventory",
    "/inventory/:path*",
    "/customers",
    "/customers/:path*",
    "/users",
    "/users/:path*",
    "/staff",
    "/staff/:path*",
    "/roles",
    "/roles/:path*",
    "/orders",
    "/orders/:path*",
    "/pos",
    "/pos/:path*",
    "/developer",
    "/developer/:path*",
    "/login",
  ],
};
