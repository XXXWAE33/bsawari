import { auth } from "@/auth";
import { canViewOrder } from "@/lib/auth/order-access";
import { subscribeOrderEvents } from "@/lib/realtime/bus";

export const dynamic = "force-dynamic";

/**
 * Server-Sent Events stream of status changes for one order. Auth-scoped:
 * admin (any), vendor (own), rider (assigned). Vendor/admin/rider dashboards
 * subscribe to this to update the timeline live, no polling.
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { id } = await params;
  const allowed = await canViewOrder(session.user.id, session.user.role, id);
  if (!allowed) {
    return new Response("Forbidden", { status: 403 });
  }

  const encoder = new TextEncoder();
  let heartbeat: ReturnType<typeof setInterval>;
  let unsubscribe: () => void = () => {};

  const stream = new ReadableStream({
    start(controller) {
      const send = (event: string, data: unknown) => {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        );
      };

      send("ready", { orderId: id });

      unsubscribe = subscribeOrderEvents(id, (event) => {
        try {
          send("status", event);
        } catch {
          // controller already closed
        }
      });

      // Keep proxies from closing the idle connection.
      heartbeat = setInterval(() => {
        try {
          controller.enqueue(encoder.encode(": ping\n\n"));
        } catch {
          clearInterval(heartbeat);
        }
      }, 25_000);

      req.signal.addEventListener("abort", () => {
        clearInterval(heartbeat);
        unsubscribe();
        try {
          controller.close();
        } catch {
          // already closed
        }
      });
    },
    cancel() {
      clearInterval(heartbeat);
      unsubscribe();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
    },
  });
}
