import { NextResponse, type NextRequest } from "next/server";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

import { SESSION_COOKIE, isSupabaseConfigured, resolvedSupabaseUrl } from "@/lib/config";

const PUBLIC_PATHS = ["/", "/login", "/signup", "/manifesto", "/terms", "/privacy"];
const PUBLIC_PREFIXES = [
  "/api/",
  "/auth/",
  "/_next",
  "/favicon",
  "/icon",
  "/opengraph-image",
  "/twitter-image",
];

function normalizePathname(pathname: string) {
  if (pathname.length > 1 && pathname.endsWith("/")) {
    return pathname.slice(0, -1);
  }
  return pathname;
}

function isPublicPath(pathname: string) {
  const normalized = normalizePathname(pathname);
  if (PUBLIC_PATHS.includes(normalized)) return true;
  return PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function isServerAction(request: NextRequest) {
  return (
    request.method === "POST" &&
    (request.headers.has("next-action") || request.headers.has("Next-Action"))
  );
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  let user: { id: string } | null = null;

  if (isSupabaseConfigured()) {
    const supabaseUrl = resolvedSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
    const supabase = createServerClient(
      supabaseUrl!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll();
          },
          setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
            cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
            supabaseResponse = NextResponse.next({ request });
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            );
          },
        },
      }
    );
    try {
      const { data } = await supabase.auth.getUser();
      user = data.user;
    } catch (error) {
      console.error("[middleware] supabase.auth.getUser() failed", error);
    }
  }

  if (!user) {
    const localId = request.cookies.get(SESSION_COOKIE)?.value;
    if (localId) user = { id: localId };
  }

  const { pathname } = request.nextUrl;

  if (isServerAction(request)) {
    return supabaseResponse;
  }

  if (!user && !isPublicPath(pathname)) {
    const redirectUrl = new URL("/login", request.url);
    redirectUrl.searchParams.set("redirectTo", pathname);
    return NextResponse.redirect(redirectUrl);
  }

  const normalized = normalizePathname(pathname);
  if (user && (normalized === "/login" || normalized === "/signup")) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return supabaseResponse;
}
