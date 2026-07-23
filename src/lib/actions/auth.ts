"use server";

import bcrypt from "bcryptjs";
import { AuthError } from "next-auth";

import { signIn, signOut } from "@/auth";
import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { uniqueSlug } from "@/lib/slug";
import { loginSchema, registerSchema } from "@/lib/validations/auth";

const SIGNIN_ERROR_MESSAGES: Record<string, string> = {
  invalid_credentials: "Incorrect email or password.",
  account_pending:
    "Your account is awaiting verification. We'll text you as soon as an administrator approves your shop.",
  account_suspended:
    "Your account has been suspended. Contact support if you believe this is a mistake.",
};

type ActionResult =
  | { ok: true; redirectTo: string }
  | { ok: false; error: string };

/** Extracts our custom CredentialsSignin code, however Auth.js wrapped it. */
function signInErrorCode(error: AuthError): string | undefined {
  if ("code" in error && typeof error.code === "string") {
    return error.code;
  }
  const cause = error.cause as { err?: unknown } | undefined;
  const inner = cause?.err;
  if (
    inner &&
    typeof inner === "object" &&
    "code" in inner &&
    typeof inner.code === "string"
  ) {
    return inner.code;
  }
  return undefined;
}

/** Only allow same-site relative redirect targets (no open redirects). */
function safeRedirect(target: string | undefined, fallback: string): string {
  if (target && target.startsWith("/") && !target.startsWith("//")) {
    return target;
  }
  return fallback;
}

export async function loginAction(
  values: unknown,
  callbackUrl?: string,
): Promise<ActionResult> {
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Enter a valid email and password." };
  }

  try {
    await signIn("credentials", {
      email: parsed.data.email,
      password: parsed.data.password,
      redirect: false,
    });
  } catch (error) {
    if (error instanceof AuthError) {
      const code = signInErrorCode(error);
      return {
        ok: false,
        error:
          (code && SIGNIN_ERROR_MESSAGES[code]) ??
          SIGNIN_ERROR_MESSAGES.invalid_credentials,
      };
    }
    throw error;
  }

  // The proxy reroutes by role, so "/dashboard" is a safe default for all
  // roles (admins land on /admin, riders on /rider).
  return { ok: true, redirectTo: safeRedirect(callbackUrl, "/dashboard") };
}

export async function registerAction(
  values: unknown,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = registerSchema.safeParse(values);
  if (!parsed.success) {
    return { ok: false, error: "Please fix the highlighted fields and try again." };
  }

  const data = parsed.data;
  const email = data.email.toLowerCase().trim();

  const existing = await db.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, error: "An account with this email already exists." };
  }

  const passwordHash = await bcrypt.hash(data.password, 12);
  const slug = await uniqueSlug(data.shopName, async (candidate) => {
    const taken = await db.vendorProfile.findUnique({
      where: { slug: candidate },
      select: { id: true },
    });
    return taken !== null;
  });

  await db.user.create({
    data: {
      name: data.name.trim(),
      email,
      phone: data.phone.trim(),
      passwordHash,
      role: "VENDOR",
      status: "PENDING",
      vendorProfile: {
        create: {
          shopName: data.shopName.trim(),
          slug,
          description: data.description?.trim() ?? "",
          phone: data.phone.trim(),
          province: data.province,
          district: data.district,
          municipality: data.municipality.trim(),
          wardNo: data.wardNo,
          tole: data.tole?.trim() || null,
        },
      },
    },
  });

  // Notify the admin inbox; registration must not fail if email does.
  try {
    await sendEmail({
      to: process.env.CONTACT_NOTIFY_EMAIL ?? "admin@bsawari.local",
      subject: `New vendor registration: ${data.shopName}`,
      text: `${data.name} (${email}, ${data.phone}) registered "${data.shopName}" in ${data.district} and is awaiting verification.`,
    });
  } catch (error) {
    console.error("Vendor registration email failed:", error);
  }

  return { ok: true };
}

export async function logoutAction(): Promise<void> {
  await signOut({ redirectTo: "/" });
}
