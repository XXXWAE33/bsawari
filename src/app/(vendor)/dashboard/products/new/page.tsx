import type { Metadata } from "next";

import { ProductForm } from "@/components/dashboard/product-form";
import { requireVerifiedVendor } from "@/lib/auth/guards";
import { getCategories } from "@/lib/data/catalog";

export const metadata: Metadata = { title: "New product" };

export default async function NewProductPage() {
  // Unverified vendors are bounced to the overview by the guard.
  await requireVerifiedVendor();
  const categories = await getCategories();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Catalogue
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold">New product</h1>
      </div>
      <ProductForm categories={categories} />
    </div>
  );
}
