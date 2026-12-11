import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { getSupabaseEnv } from "@/lib/supabase/env";

// Pages anyone can open without logging in.
const PUBLIC_PATHS = ["/login", "/status"];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublic = PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const env = getSupabaseEnv();
  if (!env) {
    // Without keys nobody can log in, so send everything to the status page.
    if (isPublic) return NextResponse.next();
    return NextResponse.redirect(new URL("/status", request.url));
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(env.url, env.key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          response.cookies.set(name, value, options),
        );
      },
    },
  });

  // Refreshes the login session if needed. Must run before any redirect decision.
  let user = null;
  try {
    const { data } = await supabase.auth.getUser();
    user = data.user;
  } catch {
    user = null;
  }

  if (!user && !isPublic) {
    // API calls get a plain "not logged in" answer instead of the login page.
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Log in first." }, { status: 401 });
    }
    return redirectKeepingCookies(request, "/login", response);
  }

  if (user && pathname === "/login") {
    return redirectKeepingCookies(request, "/", response);
  }

  return response;
}

// A redirect must carry any refreshed login cookies, or the browser keeps
// a used-up refresh token and gets logged out later.
function redirectKeepingCookies(request: NextRequest, pathname: string, from: NextResponse) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  const redirect = NextResponse.redirect(url);
  from.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
  return redirect;
}

export const config = {
  // Skip Next.js internals, static files and add-to-home-screen files.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|icons/|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|woff2?)$).*)",
  ],
};
