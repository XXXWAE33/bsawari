import { Logo } from "@/components/logo";

export function SiteFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="mx-auto flex w-full max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
        <div className="space-y-1.5">
          <Logo />
          <p className="text-sm text-muted-foreground">
            Delivery operations for Nepal — vendors, dispatch and riders, in sync.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          © {new Date().getFullYear()} bSawari · Kathmandu, Nepal
        </p>
      </div>
    </footer>
  );
}
