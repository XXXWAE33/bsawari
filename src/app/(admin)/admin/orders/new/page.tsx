import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";

import { CreateOrderForm } from "@/components/admin/create-order-form";
import { EmptyState } from "@/components/empty-state";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/auth/guards";
import { getOrderFormData } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Create order" };

export default async function NewOrderPage() {
  await requireAdmin();
  const vendors = await getOrderFormData();

  return (
    <div className="mx-auto w-full max-w-3xl space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-2">
        <Link href="/admin/orders">
          <ArrowLeft /> All orders
        </Link>
      </Button>

      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Dispatch
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold">Create order</h1>
      </div>

      {vendors.length === 0 ? (
        <EmptyState
          title="No sellable products yet"
          description="You need at least one verified vendor with an approved product before you can create an order."
        />
      ) : (
        <CreateOrderForm vendors={vendors} />
      )}
    </div>
  );
}
