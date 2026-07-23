import { auth } from "@/auth";
import { SiteFooter } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/header";

export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  return (
    <div className="flex min-h-svh flex-col">
      <SiteHeader role={session?.user?.role} />
      <main className="flex-1">{children}</main>
      <SiteFooter />
    </div>
  );
}
