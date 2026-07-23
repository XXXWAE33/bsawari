import type { OrderStatus, ProductStatus } from "@/generated/prisma/enums";
import {
  ORDER_STATUS_BADGE,
  ORDER_STATUS_LABEL,
  PRODUCT_STATUS_BADGE,
  PRODUCT_STATUS_LABEL,
} from "@/lib/orders/lifecycle";
import { cn } from "@/lib/utils";

const base =
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap";

export function OrderStatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  return (
    <span className={cn(base, ORDER_STATUS_BADGE[status], className)}>
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {ORDER_STATUS_LABEL[status]}
    </span>
  );
}

export function ProductStatusBadge({
  status,
  className,
}: {
  status: ProductStatus;
  className?: string;
}) {
  return (
    <span className={cn(base, PRODUCT_STATUS_BADGE[status], className)}>
      <span className="size-1.5 rounded-full bg-current opacity-70" />
      {PRODUCT_STATUS_LABEL[status]}
    </span>
  );
}
