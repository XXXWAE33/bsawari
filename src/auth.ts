import bcrypt from "bcryptjs";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";

import { authConfig } from "@/auth.config";
import { db } from "@/lib/db";
import { loginSchema } from "@/lib/validations/auth";

/** Typed sign-in failures so the UI can show precise, friendly messages. */
export class InvalidCredentialsError extends CredentialsSignin {
  code = "invalid_credentials";
}
export class AccountPendingError extends CredentialsSignin {
  code = "account_pending";
}
export class AccountSuspendedError extends CredentialsSignin {
  code = "account_suspended";
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
      },
      async authorize(credentials) {
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          throw new InvalidCredentialsError();
        }

        const email = parsed.data.email.toLowerCase().trim();
        const user = await db.user.findUnique({ where: { email } });
        if (!user) {
          throw new InvalidCredentialsError();
        }

        const passwordValid = await bcrypt.compare(
          parsed.data.password,
          user.passwordHash,
        );
        if (!passwordValid) {
          throw new InvalidCredentialsError();
        }

        if (user.status === "PENDING") {
          throw new AccountPendingError();
        }
        if (user.status === "SUSPENDED") {
          throw new AccountSuspendedError();
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          status: user.status,
        };
      },
    }),
  ],
});
