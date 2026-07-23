import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe Auth.js config — no Prisma imports here. The proxy (middleware)
 * instantiates NextAuth from this config alone; the Credentials provider that
 * needs the database lives in `auth.ts`.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: {
    strategy: "jwt",
  },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      // On sign-in, copy our custom fields from the user onto the token.
      if (user) {
        token.id = user.id as string;
        token.role = user.role;
        token.status = user.status;
      }
      return token;
    },
    session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.status = token.status;
      return session;
    },
  },
} satisfies NextAuthConfig;
