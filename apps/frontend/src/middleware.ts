import createIntlMiddleware from "next-intl/middleware";
import { NextRequest, NextResponse } from "next/server";
import { locales, defaultLocale } from "./lib/i18n/config";

const intlMiddleware = createIntlMiddleware({
  locales,
  defaultLocale,
  localePrefix: "always",
});

const publicPages = ["/login", "/register"];

export default function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const pathParts = pathname.split("/").filter(Boolean);
  const locale =
    pathParts[0] && locales.includes(pathParts[0] as any)
      ? pathParts[0]
      : defaultLocale;

  const pathnameWithoutLocale =
    pathParts[0] && locales.includes(pathParts[0] as any)
      ? "/" + pathParts.slice(1).join("/") || "/"
      : pathname || "/";

  const isPublicPage = publicPages.some(
    (page) =>
      pathnameWithoutLocale === page ||
      pathnameWithoutLocale.startsWith(`${page}/`)
  );

  const authToken = request.cookies.get("tour-crm-auth-token")?.value;

  if (!isPublicPage && !authToken) {
    const loginUrl = new URL(`/${locale}/login`, request.url);
    loginUrl.searchParams.set("redirect", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isPublicPage && authToken && pathnameWithoutLocale === "/login") {
    return NextResponse.redirect(new URL(`/${locale}/`, request.url));
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ["/", "/(ru|en|uz)/:path*", "/((?!_next|_vercel|api|.*\\..*).*)"],
};
