import { Package } from "lucide-react";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** Wordmark: clean sans with a gold parcel mark. */
export function Logo({
  className,
  href = "/",
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 font-display text-xl font-bold tracking-tight",
        className,
      )}
      aria-label="bSawari home"
    >
      <span className="grid size-7 place-items-center rounded-lg bg-brand text-brand-foreground">
        <Package className="size-4" aria-hidden />
      </span>
      <span>
        b<span className="text-brand">Sawari</span>
      </span>
    </Link>
  );
}
