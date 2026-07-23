import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-muted/40 px-4 py-10">
      <Link href="/" className="mb-8 text-2xl font-semibold tracking-tight">
        bSawari
      </Link>
      <div className="w-full max-w-md">{children}</div>
    </div>
  );
}
