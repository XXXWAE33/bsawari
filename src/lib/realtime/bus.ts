import "server-only";

import { EventEmitter } from "node:events";

/**
 * In-process pub/sub for live order updates. Each status change is published
 * here and fanned out to any SSE subscribers (vendor, admin, rider watching
 * the same order). Single source of truth = the StatusEvent table; this bus
 * just notifies listeners that a new row landed so they can refetch/append.
 *
 * Note: in-process means single-server. For multi-instance deployments swap
 * this for Redis pub/sub or Supabase Realtime — the publish/subscribe surface
 * stays identical.
 */

export type OrderEvent = {
  orderId: string;
  status: string;
  note: string | null;
  changedByName: string;
  createdAt: string;
};

// Survive HMR in dev by stashing the emitter on globalThis.
const globalForBus = globalThis as unknown as { orderBus?: EventEmitter };

const bus =
  globalForBus.orderBus ??
  (() => {
    const e = new EventEmitter();
    e.setMaxListeners(0); // many concurrent SSE subscribers
    return e;
  })();

if (process.env.NODE_ENV !== "production") {
  globalForBus.orderBus = bus;
}

const channel = (orderId: string) => `order:${orderId}`;

export function publishOrderEvent(event: OrderEvent): void {
  bus.emit(channel(event.orderId), event);
}

export function subscribeOrderEvents(
  orderId: string,
  listener: (event: OrderEvent) => void,
): () => void {
  bus.on(channel(orderId), listener);
  return () => bus.off(channel(orderId), listener);
}
