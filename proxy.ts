import { NextResponse, type NextRequest } from "next/server";
import { createMiddlewareClient } from "./lib/supabase.server";
import { isLocale, storefrontPath, withoutLocale } from "./lib/i18n/config";

export async function proxy(req: NextRequest) {
  const url = req.nextUrl;
  const path = withoutLocale(url.pathname);
  const prefix = url.pathname.split("/")[1];
  const localized = path !== url.pathname;
  if (localized && !storefrontPath(path)) return new NextResponse(null, { status: 404 });
  if (!localized && storefrontPath(path) && ["GET", "HEAD"].includes(req.method)) {
    const canonical = url.clone();
    canonical.pathname = "/en" + (path === "/" ? "" : path);
    return NextResponse.redirect(canonical, 308);
  }
  const headers = new Headers(req.headers);
  headers.delete("x-store-locale");
  headers.set("x-store-path", path);
  if (storefrontPath(path)) {
    headers.set("x-store-locale", localized && isLocale(prefix) ? prefix : "en");
  }
  const res = NextResponse.next({ request: { headers } });
  if (storefrontPath(path) && !path.startsWith("/user")) return res;
  const supabase = createMiddlewareClient(req, res);

  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;

  const isAdminRoute =
    path === "/dashboard" ||
    path.startsWith("/dashboard/") ||
    path === "/products-managment" ||
    path.startsWith("/products-managment/") ||
    path === "/categories-managment" ||
    path.startsWith("/categories-managment/") ||
    path.startsWith("/admin");

  if (!claims?.sub && (path.startsWith("/user") || isAdminRoute)) {
    return NextResponse.redirect(new URL(localized ? `/${prefix}/login` : "/login", req.url));
  }

  if (isAdminRoute && claims?.user_role !== "ADMIN") {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return res;
}

export const config = {
  matcher: [
    "/", "/(en|de|fr|pl|it)/:path*", "/products/:path*", "/categories/:path*",
    "/about", "/contact", "/privacy", "/terms", "/returns", "/shipping-payment",
    "/cart", "/login", "/register", "/user/:path*",
    "/admin/:path*",
    "/dashboard/:path*",
    "/products-managment/:path*",
    "/categories-managment/:path*",
  ],
};
