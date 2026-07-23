import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductForm } from "@/components/dashboard/product-form";
import { requireVerifiedVendor } from "@/lib/auth/guards";
import { getCategories } from "@/lib/data/catalog";
import { getVendorProductForEdit } from "@/lib/data/vendor";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { profile } = await requireVerifiedVendor();
  const { id } = await params;

  // Ownership enforced in the query: another vendor's id → 404.
  const [product, categories] = await Promise.all([
    getVendorProductForEdit(profile.id, id),
    getCategories(),
  ]);
  if (!product) notFound();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Catalogue
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold">Edit product</h1>
      </div>
      <ProductForm
        categories={categories}
        productId={product.id}
        defaultValues={{
          name: product.name,
          slug: product.slug,
          description: product.description,
          categoryId: product.categoryId,
          priceNPR: product.priceNPR,
          stock: product.stock,
          unit: product.unit,
          imageUrls: product.imageUrls,
        }}
      />
    </div>
  );
}
