import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

/**
 * Route protection (Next.js 16 renamed middleware.ts to proxy.ts).
 * Every route except /login and static assets needs a valid signed session.
 */
export async function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;
  const session = await verifySession(token);
  const onLogin = pathname === "/login";
  // Only the real app routes need a session; any other path falls through to the 404 page.
  const isAppRoute = pathname === "/" || /^\/(overview|customers|billing|settings)(\/|$)/.test(pathname);

  if (!session && isAppRoute) {
    const url = new URL("/login", request.url);
    if (pathname !== "/") url.searchParams.set("next", pathname + search);
    const response = NextResponse.redirect(url);
    if (token) response.cookies.delete(SESSION_COOKIE);
    return response;
  }

  if (session && (onLogin || pathname === "/")) {
    return NextResponse.redirect(new URL("/overview", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|icon.svg|robots.txt|sitemap.xml|opengraph-image).*)"],
};
