"use client";

import {
  Bike,
  ClipboardList,
  FolderTree,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Package,
  Plus,
  Store,
  TrendingUp,
  Truck,
  UserCircle,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useTransition } from "react";

import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { logoutAction } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

const ICONS = {
  overview: LayoutDashboard,
  products: Package,
  new: Plus,
  profile: UserCircle,
  vendors: Store,
  riders: Bike,
  orders: ClipboardList,
  inbox: Inbox,
  categories: FolderTree,
  deliveries: Truck,
  map: MapPin,
  analytics: TrendingUp,
  users: Users,
} as const;

export type DashboardNavItem = {
  href: string;
  label: string;
  icon: keyof typeof ICONS;
  /** Match only the exact path (for index routes). */
  exact?: boolean;
};

type ShellProps = {
  nav: DashboardNavItem[];
  areaLabel: string;
  user: { name: string; email: string };
  badge?: string;
  children: React.ReactNode;
};

function NavLinks({
  nav,
  pathname,
  onNavigate,
}: {
  nav: DashboardNavItem[];
  pathname: string;
  onNavigate?: () => void;
}) {
  // Longest-prefix match so nested routes highlight exactly one item.
  const activeHref = nav
    .filter((item) =>
      item.exact ? pathname === item.href : pathname.startsWith(item.href),
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;

  return (
    <nav className="flex flex-col gap-1" aria-label="Dashboard">
      {nav.map((item) => {
        const Icon = ICONS[item.icon];
        const active = item.href === activeHref;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-sidebar-accent text-sidebar-accent-foreground"
                : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
            )}
          >
            <Icon className="size-4" aria-hidden />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

export function DashboardShell({
  nav,
  areaLabel,
  user,
  badge,
  children,
}: ShellProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [signingOut, startSignOut] = useTransition();

  const signOut = () => startSignOut(async () => logoutAction());

  const userBlock = (
    <div className="space-y-3 border-t border-sidebar-border pt-4">
      <div className="min-w-0 px-1">
        <p className="truncate text-sm font-medium">{user.name}</p>
        <p className="truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
      <div className="flex items-center gap-1.5">
        <Button asChild variant="outline" size="sm" className="flex-1">
          <Link href="/">View site</Link>
        </Button>
        <ThemeToggle />
        <Button
          variant="ghost"
          size="icon"
          onClick={signOut}
          disabled={signingOut}
          aria-label="Sign out"
        >
          <LogOut />
        </Button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-svh">
      {/* desktop sidebar */}
      <aside className="sticky top-0 hidden h-svh w-60 shrink-0 flex-col gap-6 border-r border-sidebar-border bg-sidebar p-4 lg:flex">
        <div className="flex items-center justify-between px-1">
          <Logo />
          {badge && (
            <Badge variant="secondary" className="text-[0.65rem]">
              {badge}
            </Badge>
          )}
        </div>
        <NavLinks nav={nav} pathname={pathname} />
        <div className="mt-auto">{userBlock}</div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* mobile top bar */}
        <header className="glass sticky top-0 z-40 flex h-14 items-center justify-between gap-3 px-4 lg:hidden">
          <Logo />
          <div className="flex items-center gap-1">
            <span className="mr-1 text-xs font-medium tracking-widest text-muted-foreground uppercase">
              {areaLabel}
            </span>
            <Sheet open={open} onOpenChange={setOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open dashboard menu">
                  <Menu />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="flex w-64 flex-col">
                <SheetHeader>
                  <SheetTitle>
                    <Logo />
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-1 flex-col gap-6 px-4 pb-4">
                  <NavLinks
                    nav={nav}
                    pathname={pathname}
                    onNavigate={() => setOpen(false)}
                  />
                  <div className="mt-auto">{userBlock}</div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
