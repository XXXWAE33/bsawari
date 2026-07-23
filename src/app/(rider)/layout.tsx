import {
  DashboardShell,
  type DashboardNavItem,
} from "@/components/dashboard/shell";
import { requireRider } from "@/lib/auth/guards";

const NAV: DashboardNavItem[] = [
  { href: "/rider", label: "My deliveries", icon: "deliveries", exact: true },
  { href: "/rider/history", label: "History", icon: "orders" },
  { href: "/rider/profile", label: "Profile", icon: "profile" },
];

export default async function RiderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { session, profile } = await requireRider();

  return (
    <DashboardShell
      nav={NAV}
      areaLabel="Rider"
      badge={profile.isActive ? "Active" : "Offline"}
      user={{
        name: session.user.name ?? "Rider",
        email: session.user.email ?? "",
      }}
    >
      {children}
    </DashboardShell>
  );
}
