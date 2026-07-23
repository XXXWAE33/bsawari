import { db } from "@/lib/db";
import { subscribeOrderEvents } from "@/lib/realtime/bus";

export const dynamic = "force-dynamic";

/**
 * Public SSE stream for the customer tracking page. Scoped by the unguessable
 * tracking token rather than a session — no login required, but no token means
 * no access.
 */
export async function GET(
  req: Request,
  { params }: { params: Promise<{ token: string }> },
) {
  const { token } = await params;
  const order = await db.order.findUnique({
    where: { trackingToken: token },
    select: { id: true },
  });
  if (!order) {
    return new Response("Not found", { status: 404 });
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
      send("ready", { orderId: order.id });

      unsubscribe = subscribeOrderEvents(order.id, (event) => {
        try {
          send("status", event);
        } catch {
          // closed
        }
      });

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
