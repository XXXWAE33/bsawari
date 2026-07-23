import type { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

type EmptyStateProps = {
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  /** Optional icon; defaults to the parcel illustration. */
  icon?: LucideIcon;
};

/** Empty state — parcel illustration, or a provided icon. */
export function EmptyState({
  title,
  description,
  action,
  className,
  icon: Icon,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed px-6 py-14 text-center",
        className,
      )}
    >
      {Icon ? (
        <span className="grid size-12 place-items-center rounded-xl bg-muted text-muted-foreground">
          <Icon className="size-6" aria-hidden />
        </span>
      ) : (
        <svg
          viewBox="0 0 120 80"
          className="h-20 w-30 text-muted-foreground"
          fill="none"
          aria-hidden
        >
          <path
            d="M 6 64 C 30 48, 56 76, 86 56 S 112 40, 114 38"
            stroke="var(--brand)"
            strokeWidth="1.5"
            strokeDasharray="1.5 7"
            strokeLinecap="round"
            opacity="0.7"
          />
          <g
            stroke="currentColor"
            strokeWidth="2"
            strokeLinejoin="round"
            transform="translate(42, 14)"
          >
            <path d="M 18 0 L 36 9 L 36 27 L 18 36 L 0 27 L 0 9 Z" />
            <path d="M 0 9 L 18 18 L 36 9" />
            <line x1="18" y1="18" x2="18" y2="36" />
            <path d="M 9 4.5 L 27 13.5" opacity="0.6" />
          </g>
          <circle cx="6" cy="64" r="3" fill="currentColor" opacity="0.5" />
          <circle cx="114" cy="38" r="3" fill="var(--brand)" />
        </svg>
      )}
      <div className="space-y-1.5">
        <h3 className="font-display text-lg font-semibold">{title}</h3>
        {description && (
          <p className="mx-auto max-w-sm text-sm text-muted-foreground">
            {description}
          </p>
        )}
      </div>
      {action}
    </div>
  );
}
