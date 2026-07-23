"use client";

import Link from "next/link";

import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";

const ROLE_HOME: Record<string, string> = {
  ADMIN: "/admin",
  VENDOR: "/dashboard",
  RIDER: "/rider",
};

export function SiteHeader({
  role,
}: {
  role?: "ADMIN" | "VENDOR" | "RIDER";
}) {
  return (
    <header className="glass sticky top-0 z-50">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <div className="flex items-center gap-2">
          <ThemeToggle />
          {role ? (
            <Button asChild variant="brand" size="sm">
              <Link href={ROLE_HOME[role]}>Go to dashboard</Link>
            </Button>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm">
                <Link href="/login">Log in</Link>
              </Button>
              <Button asChild variant="brand" size="sm">
                <Link href="/register">Register your shop</Link>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
