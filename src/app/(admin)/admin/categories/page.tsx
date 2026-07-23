import type { Metadata } from "next";

import { CategoryManager } from "@/components/admin/category-manager";
import { requireAdmin } from "@/lib/auth/guards";
import { getAdminCategories } from "@/lib/data/admin";

export const metadata: Metadata = { title: "Categories" };

export default async function AdminCategoriesPage() {
  await requireAdmin();
  const categories = await getAdminCategories();

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Catalogue
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold">Categories</h1>
      </div>
      <CategoryManager categories={categories} />
    </div>
  );
}
