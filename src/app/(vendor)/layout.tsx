import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/shell";
import { requireVendor } from "@/lib/auth/guards";

const NAV: DashboardNavItem[] = [
  { href: "/dashboard", label: "Overview", icon: "overview", exact: true },
  { href: "/dashboard/products", label: "My products", icon: "products" },
  { href: "/dashboard/orders", label: "Orders", icon: "orders" },
  { href: "/dashboard/analytics", label: "Analytics", icon: "analytics" },
  { href: "/dashboard/profile", label: "Shop profile", icon: "profile" },
];

export default async function VendorLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Defense in depth: the proxy already gates /dashboard, but the layout
  // re-checks the session and role on the server.
  const { session, profile } = await requireVendor();

  return (
    <DashboardShell
      nav={NAV}
      areaLabel="Vendor"
      badge={profile.isVerified ? "Verified" : "Pending"}
      user={{
        name: session.user.name ?? profile.shopName,
        email: session.user.email ?? "",
      }}
    >
      {children}
    </DashboardShell>
  );
}
