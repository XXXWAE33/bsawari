"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

import { cn } from "@/lib/utils";

type Tab = { label: string; value: string; count?: number };

/** URL-driven filter tabs (?filter= or a custom key). */
export function FilterTabs({
  tabs,
  paramKey = "filter",
  defaultValue,
}: {
  tabs: Tab[];
  paramKey?: string;
  defaultValue: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = searchParams.get(paramKey) ?? defaultValue;

  const hrefFor = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === defaultValue) params.delete(paramKey);
    else params.set(paramKey, value);
    const qs = params.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  return (
    <div className="flex flex-wrap gap-1 rounded-lg border bg-card p-1">
      {tabs.map((tab) => {
        const isActive = active === tab.value;
        return (
          <Link
            key={tab.value}
            href={hrefFor(tab.value)}
            scroll={false}
            className={cn(
              "rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              isActive
                ? "bg-brand text-brand-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            {tab.label}
            {tab.count !== undefined && tab.count > 0 && (
              <span
                className={cn(
                  "ml-1.5 rounded-full px-1.5 py-0.5 text-xs tabular-nums",
                  isActive ? "bg-white/20" : "bg-muted",
                )}
              >
                {tab.count}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );
}
