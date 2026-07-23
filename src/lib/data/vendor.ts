import "server-only";

import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type { OrderStatus, ProductStatus } from "@/generated/prisma/enums";

/** Vendor dashboard queries — always scoped to one vendorId by the caller. */

// ── Products ────────────────────────────────────────────────────────────────

export type VendorProductRow = {
  id: string;
  name: string;
  slug: string;
  priceNPR: number;
  stock: number;
  unit: string | null;
  status: ProductStatus;
  rejectionReason: string | null;
  imageUrl: string | null;
  categoryName: string | null;
  updatedAt: string;
};

export async function getVendorProducts(
  vendorId: string,
  query?: string,
): Promise<VendorProductRow[]> {
  const where: Prisma.ProductWhereInput = {
    vendorId,
    ...(query ? { name: { contains: query, mode: "insensitive" } } : {}),
  };

  const products = await db.product.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: { category: { select: { name: true } } },
  });

  return products.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    priceNPR: p.priceNPR,
    stock: p.stock,
    unit: p.unit,
    status: p.status,
    rejectionReason: p.rejectionReason,
    imageUrl: p.imageUrls[0] ?? null,
    categoryName: p.category?.name ?? null,
    updatedAt: p.updatedAt.toISOString(),
  }));
}

export type VendorProductForEdit = {
  id: string;
  name: string;
  slug: string;
  description: string;
  categoryId: string;
  priceNPR: number;
  stock: number;
  unit: string;
  imageUrls: string[];
  status: ProductStatus;
};

/** Returns null unless the product exists AND belongs to this vendor. */
export async function getVendorProductForEdit(
  vendorId: string,
  productId: string,
): Promise<VendorProductForEdit | null> {
  const p = await db.product.findUnique({ where: { id: productId } });
  if (!p || p.vendorId !== vendorId) return null;
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    description: p.description,
    categoryId: p.categoryId ?? "",
    priceNPR: p.priceNPR,
    stock: p.stock,
    unit: p.unit ?? "",
    imageUrls: p.imageUrls,
    status: p.status,
  };
}

// ── Orders (read-only for vendors) ──────────────────────────────────────────

export type VendorOrderRow = {
  id: string;
  orderNo: string;
  customerName: string;
  amountNPR: number;
  status: OrderStatus;
  itemCount: number;
  riderName: string | null;
  createdAt: string;
  updatedAt: string;
};

export async function getVendorOrders(
  vendorId: string,
  status?: OrderStatus,
): Promise<VendorOrderRow[]> {
  const orders = await db.order.findMany({
    where: { vendorId, ...(status ? { status } : {}) },
    orderBy: { updatedAt: "desc" },
    include: {
      _count: { select: { items: true } },
      assignment: {
        include: { rider: { include: { user: { select: { name: true } } } } },
      },
    },
  });

  return orders.map((o) => ({
    id: o.id,
    orderNo: o.orderNo,
    customerName: o.customerName,
    amountNPR: o.amountNPR,
    status: o.status,
    itemCount: o._count.items,
    riderName: o.assignment?.rider.user.name ?? null,
    createdAt: o.createdAt.toISOString(),
    updatedAt: o.updatedAt.toISOString(),
  }));
}

export type OrderTimelineEntry = {
  id: string;
  status: OrderStatus;
  note: string | null;
  changedByName: string;
  createdAt: string;
};

export type VendorOrderDetail = {
  id: string;
  orderNo: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  dropAddress: string;
  amountNPR: number;
  paymentType: string;
  riderName: string | null;
  createdAt: string;
  items: { name: string; quantity: number; unitPriceNPR: number }[];
  timeline: OrderTimelineEntry[];
};

/** Returns null unless the order belongs to THIS vendor. */
export async function getVendorOrderDetail(
  vendorId: string,
  orderId: string,
): Promise<VendorOrderDetail | null> {
  const o = await db.order.findUnique({
    where: { id: orderId },
    include: {
      items: { include: { product: { select: { name: true } } } },
      assignment: {
        include: { rider: { include: { user: { select: { name: true } } } } },
      },
      events: {
        orderBy: { createdAt: "asc" },
        include: { changedBy: { select: { name: true } } },
      },
    },
  });
  if (!o || o.vendorId !== vendorId) return null;

  const { formatAddress } = await import("@/lib/nepal");
  return {
    id: o.id,
    orderNo: o.orderNo,
    status: o.status,
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    dropAddress: formatAddress(o),
    amountNPR: o.amountNPR,
    paymentType: o.paymentType,
    riderName: o.assignment?.rider.user.name ?? null,
    createdAt: o.createdAt.toISOString(),
    items: o.items.map((it) => ({
      name: it.product.name,
      quantity: it.quantity,
      unitPriceNPR: it.unitPriceNPR,
    })),
    timeline: o.events.map((e) => ({
      id: e.id,
      status: e.status,
      note: e.note,
      changedByName: e.changedBy.name,
      createdAt: e.createdAt.toISOString(),
    })),
  };
}

// ── Overview stats ──────────────────────────────────────────────────────────

const ACTIVE_STATUSES: OrderStatus[] = [
  "ORDERED",
  "ASSIGNED",
  "PICKED_UP",
  "EN_ROUTE",
];

export type VendorOverview = {
  totalProducts: number;
  pendingProducts: number;
  activeOrders: number;
  deliveredThisWeek: number;
  revenueNPR: number;
  recentOrders: VendorOrderRow[];
};

export async function getVendorOverview(
  vendorId: string,
): Promise<VendorOverview> {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalProducts,
    pendingProducts,
    activeOrders,
    deliveredThisWeek,
    revenue,
    recentOrders,
  ] = await Promise.all([
    db.product.count({ where: { vendorId } }),
    db.product.count({ where: { vendorId, status: "PENDING_APPROVAL" } }),
    db.order.count({ where: { vendorId, status: { in: ACTIVE_STATUSES } } }),
    db.order.count({
      where: { vendorId, status: "DELIVERED", updatedAt: { gte: weekAgo } },
    }),
    db.order.aggregate({
      where: { vendorId, status: "DELIVERED" },
      _sum: { amountNPR: true },
    }),
    getVendorOrders(vendorId).then((rows) => rows.slice(0, 5)),
  ]);

  return {
    totalProducts,
    pendingProducts,
    activeOrders,
    deliveredThisWeek,
    revenueNPR: revenue._sum.amountNPR ?? 0,
    recentOrders,
  };
}

// ── Analytics ───────────────────────────────────────────────────────────────

export type VendorAnalytics = {
  totalProducts: number;
  approvedProducts: number;
  ordersThisWeek: number;
  deliveredAllTime: number;
  revenueNPR: number;
  statusCounts: { status: OrderStatus; count: number }[];
  topProducts: { name: string; unitsSold: number; revenueNPR: number }[];
};

export async function getVendorAnalytics(
  vendorId: string,
): Promise<VendorAnalytics> {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [
    totalProducts,
    approvedProducts,
    ordersThisWeek,
    deliveredAllTime,
    revenue,
    grouped,
    topItems,
  ] = await Promise.all([
    db.product.count({ where: { vendorId } }),
    db.product.count({ where: { vendorId, status: "APPROVED" } }),
    db.order.count({ where: { vendorId, createdAt: { gte: weekAgo } } }),
    db.order.count({ where: { vendorId, status: "DELIVERED" } }),
    db.order.aggregate({
      where: { vendorId, status: "DELIVERED" },
      _sum: { amountNPR: true },
    }),
    db.order.groupBy({
      by: ["status"],
      where: { vendorId },
      _count: { _all: true },
    }),
    // Top products by units sold on delivered orders.
    db.orderItem.groupBy({
      by: ["productId"],
      where: { order: { vendorId, status: "DELIVERED" } },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
  ]);

  const productNames = topItems.length
    ? await db.product.findMany({
        where: { id: { in: topItems.map((t) => t.productId) } },
        select: { id: true, name: true },
      })
    : [];
  const nameById = new Map(productNames.map((p) => [p.id, p.name]));

  // Revenue per top product needs the unit prices; fetch summed line totals.
  const topProducts = await Promise.all(
    topItems.map(async (t) => {
      const lines = await db.orderItem.findMany({
        where: { productId: t.productId, order: { vendorId, status: "DELIVERED" } },
        select: { quantity: true, unitPriceNPR: true },
      });
      const revenueNPR = lines.reduce(
        (sum, l) => sum + l.quantity * l.unitPriceNPR,
        0,
      );
      return {
        name: nameById.get(t.productId) ?? "Unknown",
        unitsSold: t._sum.quantity ?? 0,
        revenueNPR,
      };
    }),
  );

  return {
    totalProducts,
    approvedProducts,
    ordersThisWeek,
    deliveredAllTime,
    revenueNPR: revenue._sum.amountNPR ?? 0,
    statusCounts: grouped.map((g) => ({
      status: g.status,
      count: g._count._all,
    })),
    topProducts,
  };
}

export async function getVendorProfileForEdit(vendorId: string) {
  return db.vendorProfile.findUnique({ where: { id: vendorId } });
}
