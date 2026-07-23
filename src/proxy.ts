import NextAuth from "next-auth";
import { NextResponse } from "next/server";

import { authConfig } from "@/auth.config";

// A DB-free NextAuth instance: enough to read + verify the session JWT.
const { auth } = NextAuth(authConfig);

const ROLE_HOME: Record<string, string> = {
  ADMIN: "/admin",
  VENDOR: "/dashboard",
  RIDER: "/rider",
};

/**
 * Route protection. This is the first wall, not the only one — every layout
 * and server action re-checks role and ownership on the server.
 */
export default auth((req) => {
  const { nextUrl } = req;
  const user = req.auth?.user;

  const isVendorArea = nextUrl.pathname.startsWith("/dashboard");
  const isAdminArea = nextUrl.pathname.startsWith("/admin");
  const isRiderArea = nextUrl.pathname.startsWith("/rider");
  const isAuthPage =
    nextUrl.pathname === "/login" || nextUrl.pathname === "/register";

  // Unauthenticated users get bounced to login with a return URL.
  if ((isVendorArea || isAdminArea || isRiderArea) && !user) {
    const loginUrl = new URL("/login", nextUrl);
    loginUrl.searchParams.set("callbackUrl", nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Role walls: each role only ever reaches its own area.
  if (user) {
    const home = ROLE_HOME[user.role] ?? "/login";
    if (isAdminArea && user.role !== "ADMIN") {
      return NextResponse.redirect(new URL(home, nextUrl));
    }
    if (isVendorArea && user.role !== "VENDOR") {
      return NextResponse.redirect(new URL(home, nextUrl));
    }
    if (isRiderArea && user.role !== "RIDER") {
      return NextResponse.redirect(new URL(home, nextUrl));
    }
    // Logged-in users have no business on the auth pages.
    if (isAuthPage) {
      return NextResponse.redirect(new URL(home, nextUrl));
    }
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/admin/:path*",
    "/rider/:path*",
    "/login",
    "/register",
  ],
};
