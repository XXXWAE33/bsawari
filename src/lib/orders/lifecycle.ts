import type { OrderStatus, Role } from "@/generated/prisma/enums";

/**
 * The delivery lifecycle state machine. Every transition is validated here
 * on the server — UI buttons are a convenience, never the authority.
 *
 * ORDERED → ASSIGNED → PICKED_UP → EN_ROUTE → DELIVERED
 *                                        ↘ FAILED / RETURNED
 */

export const ORDER_FLOW: OrderStatus[] = [
  "ORDERED",
  "ASSIGNED",
  "PICKED_UP",
  "EN_ROUTE",
  "DELIVERED",
];

const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  ORDERED: ["ASSIGNED", "FAILED"],
  ASSIGNED: ["PICKED_UP", "FAILED"],
  PICKED_UP: ["EN_ROUTE", "FAILED", "RETURNED"],
  EN_ROUTE: ["DELIVERED", "FAILED", "RETURNED"],
  DELIVERED: [],
  FAILED: ["ASSIGNED"], // admin can retry with a new rider
  RETURNED: ["ASSIGNED"],
};

/** Statuses a rider may set on their own assigned delivery. */
const RIDER_ALLOWED: OrderStatus[] = [
  "PICKED_UP",
  "EN_ROUTE",
  "DELIVERED",
  "FAILED",
  "RETURNED",
];

export function canTransition(
  from: OrderStatus,
  to: OrderStatus,
  role: Role,
): boolean {
  if (!TRANSITIONS[from].includes(to)) return false;
  if (role === "ADMIN") return true;
  if (role === "RIDER") return RIDER_ALLOWED.includes(to);
  return false; // vendors observe, never mutate
}

/** Status options a role may move this order to right now. */
export function nextStatusesFor(from: OrderStatus, role: Role): OrderStatus[] {
  return TRANSITIONS[from].filter((to) => canTransition(from, to, role));
}

export function isTerminal(status: OrderStatus): boolean {
  return status === "DELIVERED";
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
  ORDERED: "Ordered",
  ASSIGNED: "Rider assigned",
  PICKED_UP: "Picked up",
  EN_ROUTE: "En route",
  DELIVERED: "Delivered",
  FAILED: "Failed",
  RETURNED: "Returned",
};

/**
 * Status color system: amber = pending, blue = in progress,
 * green = delivered, red = failed/returned. Tailwind classes.
 */
export const ORDER_STATUS_BADGE: Record<OrderStatus, string> = {
  ORDERED: "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  ASSIGNED: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  PICKED_UP: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  EN_ROUTE: "bg-blue-500/15 text-blue-700 dark:text-blue-400 border-blue-500/30",
  DELIVERED: "bg-green-600/15 text-green-700 dark:text-green-400 border-green-600/30",
  FAILED: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
  RETURNED: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
};

export const PRODUCT_STATUS_LABEL = {
  PENDING_APPROVAL: "Pending approval",
  APPROVED: "Approved",
  REJECTED: "Rejected",
} as const;

export const PRODUCT_STATUS_BADGE = {
  PENDING_APPROVAL:
    "bg-amber-500/15 text-amber-700 dark:text-amber-400 border-amber-500/30",
  APPROVED: "bg-green-600/15 text-green-700 dark:text-green-400 border-green-600/30",
  REJECTED: "bg-red-500/15 text-red-700 dark:text-red-400 border-red-500/30",
} as const;

/** Human-friendly order number, e.g. BSW-4F2K9C. */
export function generateOrderNo(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // no confusable chars
  let suffix = "";
  for (let i = 0; i < 6; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `BSW-${suffix}`;
}
