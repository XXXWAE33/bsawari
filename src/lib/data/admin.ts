import "server-only";

import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";
import type {
  OrderStatus,
  ProductStatus,
  VehicleType,
} from "@/generated/prisma/enums";
import { formatAddress } from "@/lib/nepal";

const IN_TRANSIT: OrderStatus[] = ["ASSIGNED", "PICKED_UP", "EN_ROUTE"];
const ACTIVE_ORDER: OrderStatus[] = ["ORDERED", ...IN_TRANSIT];

export type AdminOverview = {
  pendingProducts: number;
  totalOrders: number;
  inTransit: number;
  deliveredToday: number;
  activeRiders: number;
  pendingVendors: number;
  revenueNPR: number;
  recentOrders: {
    id: string;
    orderNo: string;
    customerName: string;
    shopName: string;
    amountNPR: number;
    status: OrderStatus;
    updatedAt: string;
  }[];
};

export async function getAdminOverview(): Promise<AdminOverview> {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);

  const [
    pendingProducts,
    totalOrders,
    inTransit,
    deliveredToday,
    activeRiders,
    pendingVendors,
    revenue,
    recent,
  ] = await Promise.all([
    db.product.count({ where: { status: "PENDING_APPROVAL" } }),
    db.order.count(),
    db.order.count({ where: { status: { in: IN_TRANSIT } } }),
    db.order.count({
      where: { status: "DELIVERED", updatedAt: { gte: startOfDay } },
    }),
    db.riderProfile.count({ where: { isActive: true } }),
    db.vendorProfile.count({ where: { isVerified: false } }),
    db.order.aggregate({
      where: { status: "DELIVERED" },
      _sum: { amountNPR: true },
    }),
    db.order.findMany({
      orderBy: { updatedAt: "desc" },
      take: 6,
      include: { vendor: { select: { shopName: true } } },
    }),
  ]);

  return {
    pendingProducts,
    totalOrders,
    inTransit,
    deliveredToday,
    activeRiders,
    pendingVendors,
    revenueNPR: revenue._sum.amountNPR ?? 0,
    recentOrders: recent.map((o) => ({
      id: o.id,
      orderNo: o.orderNo,
      customerName: o.customerName,
      shopName: o.vendor.shopName,
      amountNPR: o.amountNPR,
      status: o.status,
      updatedAt: o.updatedAt.toISOString(),
    })),
  };
}

// ── Product approvals ───────────────────────────────────────────────────────

export type AdminProductRow = {
  id: string;
  name: string;
  priceNPR: number;
  stock: number;
  unit: string | null;
  status: ProductStatus;
  rejectionReason: string | null;
  imageUrl: string | null;
  description: string;
  categoryName: string | null;
  shopName: string;
  createdAt: string;
};

export async function getAdminProducts(
  filter: "pending" | "all" | "approved" | "rejected" = "pending",
  query?: string,
): Promise<AdminProductRow[]> {
  const statusWhere: Prisma.ProductWhereInput =
    filter === "pending"
      ? { status: "PENDING_APPROVAL" }
      : filter === "approved"
        ? { status: "APPROVED" }
        : filter === "rejected"
          ? { status: "REJECTED" }
          : {};

  const products = await db.product.findMany({
    where: {
      ...statusWhere,
      ...(query
        ? {
            OR: [
              { name: { contains: query, mode: "insensitive" } },
              { vendor: { shopName: { contains: query, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: {
      category: { select: { name: true } },
      vendor: { select: { shopName: true } },
    },
  });

  return products.map((p) => ({
    id: p.id,
    name: p.name,
    priceNPR: p.priceNPR,
    stock: p.stock,
    unit: p.unit,
    status: p.status,
    rejectionReason: p.rejectionReason,
    imageUrl: p.imageUrls[0] ?? null,
    description: p.description,
    categoryName: p.category?.name ?? null,
    shopName: p.vendor.shopName,
    createdAt: p.createdAt.toISOString(),
  }));
}

// ── Orders ──────────────────────────────────────────────────────────────────

export type AdminOrderRow = {
  id: string;
  orderNo: string;
  customerName: string;
  shopName: string;
  amountNPR: number;
  paymentType: string;
  status: OrderStatus;
  riderName: string | null;
  district: string;
  updatedAt: string;
};

export async function getAdminOrders(params: {
  query?: string;
  status?: OrderStatus | "all" | "active";
}): Promise<AdminOrderRow[]> {
  const { query, status = "all" } = params;
  const statusWhere: Prisma.OrderWhereInput =
    status === "active"
      ? { status: { in: ACTIVE_ORDER } }
      : status === "all"
        ? {}
        : { status };

  const orders = await db.order.findMany({
    where: {
      ...statusWhere,
      ...(query
        ? {
            OR: [
              { orderNo: { contains: query, mode: "insensitive" } },
              { customerName: { contains: query, mode: "insensitive" } },
              { vendor: { shopName: { contains: query, mode: "insensitive" } } },
            ],
          }
        : {}),
    },
    orderBy: { updatedAt: "desc" },
    include: {
      vendor: { select: { shopName: true } },
      assignment: {
        include: { rider: { include: { user: { select: { name: true } } } } },
      },
    },
  });

  return orders.map((o) => ({
    id: o.id,
    orderNo: o.orderNo,
    customerName: o.customerName,
    shopName: o.vendor.shopName,
    amountNPR: o.amountNPR,
    paymentType: o.paymentType,
    status: o.status,
    riderName: o.assignment?.rider.user.name ?? null,
    district: o.district,
    updatedAt: o.updatedAt.toISOString(),
  }));
}

export type AdminOrderDetail = {
  id: string;
  orderNo: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  dropAddress: string;
  addressNote: string | null;
  pickupAddress: string;
  shopName: string;
  amountNPR: number;
  paymentType: string;
  pickupLat: number | null;
  pickupLng: number | null;
  dropLat: number | null;
  dropLng: number | null;
  rider: { id: string; name: string } | null;
  createdAt: string;
  items: { name: string; quantity: number; unitPriceNPR: number }[];
  timeline: {
    id: string;
    status: OrderStatus;
    note: string | null;
    changedByName: string;
    createdAt: string;
  }[];
};

export async function getAdminOrderDetail(
  orderId: string,
): Promise<AdminOrderDetail | null> {
  const o = await db.order.findUnique({
    where: { id: orderId },
    include: {
      vendor: true,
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
  if (!o) return null;

  return {
    id: o.id,
    orderNo: o.orderNo,
    status: o.status,
    customerName: o.customerName,
    customerPhone: o.customerPhone,
    dropAddress: formatAddress(o),
    addressNote: o.addressNote,
    pickupAddress: formatAddress({
      tole: o.vendor.tole,
      wardNo: o.vendor.wardNo,
      municipality: o.vendor.municipality,
      district: o.vendor.district,
      province: o.vendor.province,
    }),
    shopName: o.vendor.shopName,
    amountNPR: o.amountNPR,
    paymentType: o.paymentType,
    pickupLat: o.pickupLat,
    pickupLng: o.pickupLng,
    dropLat: o.dropLat,
    dropLng: o.dropLng,
    rider: o.assignment
      ? { id: o.assignment.riderId, name: o.assignment.rider.user.name }
      : null,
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

// ── Vendors ─────────────────────────────────────────────────────────────────

export type AdminVendorRow = {
  id: string;
  shopName: string;
  ownerName: string;
  email: string;
  phone: string | null;
  address: string;
  isVerified: boolean;
  userStatus: string;
  productCount: number;
  createdAt: string;
};

export async function getAdminVendors(query?: string): Promise<AdminVendorRow[]> {
  const vendors = await db.vendorProfile.findMany({
    where: query
      ? {
          OR: [
            { shopName: { contains: query, mode: "insensitive" } },
            { user: { email: { contains: query, mode: "insensitive" } } },
          ],
        }
      : {},
    orderBy: [{ isVerified: "asc" }, { createdAt: "desc" }],
    include: {
      user: { select: { name: true, email: true, status: true } },
      _count: { select: { products: true } },
    },
  });

  return vendors.map((v) => ({
    id: v.id,
    shopName: v.shopName,
    ownerName: v.user.name,
    email: v.user.email,
    phone: v.phone,
    address: formatAddress(v),
    isVerified: v.isVerified,
    userStatus: v.user.status,
    productCount: v._count.products,
    createdAt: v.createdAt.toISOString(),
  }));
}

// ── Riders ──────────────────────────────────────────────────────────────────

export type AdminRiderRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  vehicleType: VehicleType;
  isActive: boolean;
  activeLoad: number;
  lastSeenAt: string | null;
};

export async function getAdminRiders(): Promise<AdminRiderRow[]> {
  const riders = await db.riderProfile.findMany({
    orderBy: { createdAt: "asc" },
    include: {
      user: { select: { name: true, email: true, phone: true } },
      _count: {
        select: { assignments: { where: { order: { status: { in: IN_TRANSIT } } } } },
      },
    },
  });

  return riders.map((r) => ({
    id: r.id,
    name: r.user.name,
    email: r.user.email,
    phone: r.user.phone,
    vehicleType: r.vehicleType,
    isActive: r.isActive,
    activeLoad: r._count.assignments,
    lastSeenAt: r.lastSeenAt?.toISOString() ?? null,
  }));
}

/** Active riders with their current load — for the assignment picker. */
export async function getAvailableRiders(): Promise<
  { id: string; name: string; vehicleType: VehicleType; activeLoad: number }[]
> {
  const riders = await db.riderProfile.findMany({
    where: { isActive: true },
    include: {
      user: { select: { name: true } },
      _count: {
        select: { assignments: { where: { order: { status: { in: IN_TRANSIT } } } } },
      },
    },
  });
  return riders
    .map((r) => ({
      id: r.id,
      name: r.user.name,
      vehicleType: r.vehicleType,
      activeLoad: r._count.assignments,
    }))
    .sort((a, b) => a.activeLoad - b.activeLoad);
}

// ── Categories ──────────────────────────────────────────────────────────────

export async function getAdminCategories(): Promise<
  { id: string; name: string; slug: string; productCount: number }[]
> {
  const categories = await db.category.findMany({
    orderBy: { name: "asc" },
    include: { _count: { select: { products: true } } },
  });
  return categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    productCount: c._count.products,
  }));
}

// ── Order-creation helpers ──────────────────────────────────────────────────

/** Verified vendors with at least one approved product, for the order form. */
export async function getVendorsForOrder(): Promise<
  { id: string; shopName: string }[]
> {
  const vendors = await db.vendorProfile.findMany({
    where: { isVerified: true, products: { some: { status: "APPROVED" } } },
    orderBy: { shopName: "asc" },
    select: { id: true, shopName: true },
  });
  return vendors;
}

export async function getApprovedProductsByVendor(
  vendorId: string,
): Promise<{ id: string; name: string; priceNPR: number }[]> {
  return db.product.findMany({
    where: { vendorId, status: "APPROVED" },
    orderBy: { name: "asc" },
    select: { id: true, name: true, priceNPR: true },
  });
}

// ── Live map ────────────────────────────────────────────────────────────────

export type MapDelivery = {
  orderId: string;
  orderNo: string;
  status: OrderStatus;
  dropLat: number;
  dropLng: number;
  customerName: string;
};

export type MapRider = {
  riderId: string;
  name: string;
  lat: number;
  lng: number;
  activeLoad: number;
  lastSeenAt: string | null;
};

export async function getLiveMapData(): Promise<{
  deliveries: MapDelivery[];
  riders: MapRider[];
}> {
  const [orders, riders] = await Promise.all([
    db.order.findMany({
      where: {
        status: { in: IN_TRANSIT },
        dropLat: { not: null },
        dropLng: { not: null },
      },
      select: {
        id: true,
        orderNo: true,
        status: true,
        dropLat: true,
        dropLng: true,
        customerName: true,
      },
    }),
    db.riderProfile.findMany({
      where: { isActive: true, currentLat: { not: null }, currentLng: { not: null } },
      include: {
        user: { select: { name: true } },
        _count: {
          select: { assignments: { where: { order: { status: { in: IN_TRANSIT } } } } },
        },
      },
    }),
  ]);

  return {
    deliveries: orders.map((o) => ({
      orderId: o.id,
      orderNo: o.orderNo,
      status: o.status,
      dropLat: o.dropLat!,
      dropLng: o.dropLng!,
      customerName: o.customerName,
    })),
    riders: riders.map((r) => ({
      riderId: r.id,
      name: r.user.name,
      lat: r.currentLat!,
      lng: r.currentLng!,
      activeLoad: r._count.assignments,
      lastSeenAt: r.lastSeenAt?.toISOString() ?? null,
    })),
  };
}

export type OrderFormVendor = {
  id: string;
  shopName: string;
  products: { id: string; name: string; priceNPR: number }[];
};

/** All verified vendors with their approved products, for the order form. */
export async function getOrderFormData(): Promise<OrderFormVendor[]> {
  const vendors = await db.vendorProfile.findMany({
    where: { isVerified: true, products: { some: { status: "APPROVED" } } },
    orderBy: { shopName: "asc" },
    select: {
      id: true,
      shopName: true,
      products: {
        where: { status: "APPROVED" },
        orderBy: { name: "asc" },
        select: { id: true, name: true, priceNPR: true },
      },
    },
  });
  return vendors;
}
