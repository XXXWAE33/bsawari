import { AlertCircle, Package, Pencil, Plus } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";

import { DashboardSearch } from "@/components/dashboard/dashboard-search";
import { DeleteProductButton } from "@/components/dashboard/delete-product-button";
import { EmptyState } from "@/components/empty-state";
import { ProductStatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { requireVendor } from "@/lib/auth/guards";
import { getVendorProducts } from "@/lib/data/vendor";
import { formatNPR } from "@/lib/format";

export const metadata: Metadata = { title: "My products" };

export default async function VendorProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { profile } = await requireVendor();
  const { q } = await searchParams;
  const products = await getVendorProducts(profile.id, q);

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
            Catalogue
          </p>
          <h1 className="mt-1 font-display text-2xl font-bold">My products</h1>
        </div>
        {profile.isVerified && (
          <Button asChild variant="brand">
            <Link href="/dashboard/products/new">
              <Plus /> Add product
            </Link>
          </Button>
        )}
      </div>

      {!profile.isVerified && (
        <Card className="border-amber-500/40 bg-amber-500/10">
          <CardContent className="flex items-center gap-3 pt-6 text-sm">
            <AlertCircle className="size-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
            Your shop is awaiting verification. You can add products once an
            admin approves your shop.
          </CardContent>
        </Card>
      )}

      <Suspense>
        <DashboardSearch placeholder="Search your products…" />
      </Suspense>

      {products.length === 0 ? (
        <EmptyState
          icon={Package}
          title={q ? "No products matched" : "No products yet"}
          description={
            q
              ? `Nothing matches “${q}”.`
              : "Add your first product — it goes to an admin for approval, then it can be ordered."
          }
          action={
            !q && profile.isVerified ? (
              <Button asChild variant="brand">
                <Link href="/dashboard/products/new">
                  <Plus /> Add product
                </Link>
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          {/* desktop table */}
          <Card className="hidden overflow-hidden py-0 md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Stock</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="w-20 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell>
                      <div className="flex items-center gap-3">
                        <div className="relative size-10 shrink-0 overflow-hidden rounded-md border bg-muted">
                          {p.imageUrl && (
                            <Image src={p.imageUrl} alt="" fill sizes="40px" className="object-cover" />
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="max-w-64 truncate font-medium">{p.name}</p>
                          {p.status === "REJECTED" && p.rejectionReason && (
                            <p className="max-w-64 truncate text-xs text-destructive">
                              {p.rejectionReason}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {p.categoryName ?? "—"}
                    </TableCell>
                    <TableCell>
                      <ProductStatusBadge status={p.status} />
                    </TableCell>
                    <TableCell className="text-right tabular-nums">{p.stock}</TableCell>
                    <TableCell className="text-right tabular-nums">
                      {formatNPR(p.priceNPR)}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button asChild variant="ghost" size="icon-sm" aria-label={`Edit ${p.name}`}>
                          <Link href={`/dashboard/products/${p.id}/edit`}>
                            <Pencil />
                          </Link>
                        </Button>
                        <DeleteProductButton productId={p.id} productName={p.name} />
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>

          {/* mobile cards */}
          <div className="grid gap-3 md:hidden">
            {products.map((p) => (
              <Card key={p.id}>
                <CardContent className="flex items-center gap-3 p-4">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg border bg-muted">
                    {p.imageUrl && (
                      <Image src={p.imageUrl} alt="" fill sizes="56px" className="object-cover" />
                    )}
                  </div>
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="truncate text-sm font-medium">{p.name}</p>
                    <div className="flex items-center gap-2">
                      <ProductStatusBadge status={p.status} />
                    </div>
                    <p className="text-xs tabular-nums text-muted-foreground">
                      {formatNPR(p.priceNPR)} · {p.stock} in stock
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1">
                    <Button asChild variant="ghost" size="icon-sm" aria-label={`Edit ${p.name}`}>
                      <Link href={`/dashboard/products/${p.id}/edit`}>
                        <Pencil />
                      </Link>
                    </Button>
                    <DeleteProductButton productId={p.id} productName={p.name} />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
