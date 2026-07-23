import "server-only";

import { redirect } from "next/navigation";

import { auth } from "@/auth";
import { db } from "@/lib/db";

/**
 * Server-side authorization guards. Every protected page, layout and server
 * action calls one of these — the proxy is only the first line of defense.
 */

const ROLE_HOME = {
  ADMIN: "/admin",
  VENDOR: "/dashboard",
  RIDER: "/rider",
} as const;

export async function requireSession() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }
  return session;
}

export async function requireAdmin() {
  const session = await requireSession();
  if (session.user.role !== "ADMIN") {
    redirect(ROLE_HOME[session.user.role] ?? "/login");
  }
  return session;
}

/** Logged-in vendor with their profile. */
export async function requireVendor() {
  const session = await requireSession();
  if (session.user.role !== "VENDOR") {
    redirect(ROLE_HOME[session.user.role] ?? "/login");
  }
  const profile = await db.vendorProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) {
    // A vendor user without a profile is a broken account.
    redirect("/login");
  }
  return { session, profile };
}

/** Vendor that an admin has verified (required for product writes). */
export async function requireVerifiedVendor() {
  const result = await requireVendor();
  if (!result.profile.isVerified) {
    redirect("/dashboard");
  }
  return result;
}

/** Logged-in rider with their profile. */
export async function requireRider() {
  const session = await requireSession();
  if (session.user.role !== "RIDER") {
    redirect(ROLE_HOME[session.user.role] ?? "/login");
  }
  const profile = await db.riderProfile.findUnique({
    where: { userId: session.user.id },
  });
  if (!profile) {
    redirect("/login");
  }
  return { session, profile };
}
