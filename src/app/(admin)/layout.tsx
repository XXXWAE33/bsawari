import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/shell";
import { requireAdmin } from "@/lib/auth/guards";

const NAV: DashboardNavItem[] = [
  { href: "/admin", label: "Overview", icon: "overview", exact: true },
  { href: "/admin/products", label: "Product approvals", icon: "inbox" },
  { href: "/admin/orders", label: "Orders", icon: "orders" },
  { href: "/admin/map", label: "Live map", icon: "map" },
  { href: "/admin/vendors", label: "Vendors", icon: "vendors" },
  { href: "/admin/riders", label: "Riders", icon: "riders" },
  { href: "/admin/categories", label: "Categories", icon: "categories" },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireAdmin();

  return (
    <DashboardShell
      nav={NAV}
      areaLabel="Admin"
      badge="Admin"
      user={{
        name: session.user.name ?? "Administrator",
        email: session.user.email ?? "",
      }}
    >
      {children}
    </DashboardShell>
  );
}
