import "server-only";

import { db } from "@/lib/db";

export async function getCategories() {
  return db.category.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, slug: true },
  });
}
