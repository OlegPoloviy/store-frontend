import { NextResponse, type NextRequest } from "next/server";
import { createMiddlewareClient } from "./lib/supabase.server";
import { decodeJWT } from "./lib/util/JWTUtil";

import { isLocale, storefrontPath, withoutLocale } from "./lib/i18n/config";

export async function proxy(req: NextRequest) {
  const url = req.nextUrl;
  const path = withoutLocale(url.pathname);
  const prefix = url.pathname.split("/")[1];
  const localized = path !== url.pathname;
  if (localized && !storefrontPath(path)) return new NextResponse(null, { status: 404 });
  const headers = new Headers(req.headers);
  headers.delete("x-store-locale");
  if (storefrontPath(path)) {
    headers.set("x-store-locale", localized && isLocale(prefix) ? prefix : "en");
  }
  const res = NextResponse.next({ request: { headers } });
  if (storefrontPath(path) && !path.startsWith("/user")) return res;
  const supabase = createMiddlewareClient(req, res);

  const {
    data: { session },
  } = await supabase.auth.getSession();
  const user = session?.user;

  const isAdminRoute =
    path === "/dashboard" ||
    path.startsWith("/dashboard/") ||
    path === "/products-managment" ||
    path.startsWith("/products-managment/") ||
    path === "/categories-managment" ||
    path.startsWith("/categories-managment/") ||
    path.startsWith("/admin");

  if (!user && (path.startsWith("/user") || isAdminRoute)) {
    return NextResponse.redirect(new URL(localized ? `/${prefix}/login` : "/login", req.url));
  }

  const jwtPayload = session?.access_token
    ? decodeJWT(session.access_token)
    : null;
  const role = jwtPayload?.user_role || "USER";

  if (isAdminRoute && role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return res;
}

export const config = {
  matcher: [
    "/", "/(de|fr|pl|it)/:path*", "/products/:path*", "/categories/:path*",
    "/about", "/cart", "/login", "/register", "/user/:path*",
    "/admin/:path*",
    "/dashboard/:path*",
    "/products-managment/:path*",
    "/categories-managment/:path*",
  ],
};
