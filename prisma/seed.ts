import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

import { PrismaClient } from "../src/generated/prisma/client";
import type { OrderStatus } from "../src/generated/prisma/enums";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const db = new PrismaClient({ adapter });

const PASSWORDS = {
  admin: "Admin123!",
  vendor: "Vendor123!",
  rider: "Rider123!",
};

const IMG = "/images/seed";

const minutesAgo = (m: number) => new Date(Date.now() - m * 60_000);

async function main() {
  console.log("Seeding bSawari (Nepal delivery platform)…");

  const [adminHash, vendorHash, riderHash] = await Promise.all([
    bcrypt.hash(PASSWORDS.admin, 12),
    bcrypt.hash(PASSWORDS.vendor, 12),
    bcrypt.hash(PASSWORDS.rider, 12),
  ]);

  // ── Admin ─────────────────────────────────────────────────────────────
  const admin = await db.user.upsert({
    where: { email: "admin@bsawari.com" },
    update: {},
    create: {
      name: "Aarav Shrestha",
      email: "admin@bsawari.com",
      phone: "+977 9801000001",
      passwordHash: adminHash,
      role: "ADMIN",
      status: "ACTIVE",
    },
  });

  // ── Categories ────────────────────────────────────────────────────────
  const categoryDefs = [
    { name: "Groceries & Fresh", slug: "groceries-fresh" },
    { name: "Electronics", slug: "electronics" },
    { name: "Fashion & Apparel", slug: "fashion-apparel" },
    { name: "Handicrafts", slug: "handicrafts" },
    { name: "Health & Beauty", slug: "health-beauty" },
  ];
  const categories: Record<string, string> = {};
  for (const def of categoryDefs) {
    const cat = await db.category.upsert({
      where: { slug: def.slug },
      update: { name: def.name },
      create: def,
    });
    categories[def.slug] = cat.id;
  }

  // ── Vendors ───────────────────────────────────────────────────────────
  const vendorDefs = [
    {
      user: { name: "Sunita Maharjan", email: "freshmart@bsawari.com", phone: "+977 9841234567" },
      verified: true,
      profile: {
        shopName: "Himalayan Fresh Mart",
        slug: "himalayan-fresh-mart",
        description:
          "Farm-fresh vegetables, fruits and daily groceries sourced every morning from Kalimati bazaar.",
        logoUrl: `${IMG}/vendors/atlas.svg`,
        phone: "+977 9841234567",
        province: "Bagmati",
        district: "Kathmandu",
        municipality: "Kathmandu Metropolitan City",
        wardNo: 13,
        tole: "Kalimati",
        pickupLat: 27.6986,
        pickupLng: 85.2936,
      },
      products: [
        {
          name: "Organic Vegetable Basket (5 kg)",
          slug: "organic-vegetable-basket-5kg",
          description:
            "Seasonal mixed vegetables — saag, cauliflower, tomatoes, beans and gourds — picked the same morning from Kavre farms. Washed and packed in a returnable crate.",
          category: "groceries-fresh",
          priceNPR: 850,
          stock: 40,
          unit: "per basket",
          status: "APPROVED" as const,
          imageUrls: [`${IMG}/products/packaging.svg`],
        },
        {
          name: "Jumla Marsi Rice (5 kg)",
          slug: "jumla-marsi-rice-5kg",
          description:
            "Premium red Marsi rice from Jumla, the himalayan heirloom variety. Naturally grown above 2,500 m, nutty flavour, cooks soft.",
          category: "groceries-fresh",
          priceNPR: 1450,
          stock: 60,
          unit: "per 5 kg bag",
          status: "APPROVED" as const,
          imageUrls: [`${IMG}/products/packaging-alt.svg`],
        },
        {
          name: "Ilam Orthodox Tea (250 g)",
          slug: "ilam-orthodox-tea-250g",
          description:
            "First-flush orthodox leaf tea from the Ilam hills. Floral, bright and hand-rolled at a small family estate.",
          category: "groceries-fresh",
          priceNPR: 675,
          stock: 120,
          unit: "per pack",
          status: "APPROVED" as const,
          imageUrls: [`${IMG}/products/cold-chain.svg`],
        },
        {
          name: "Fresh Juju Dhau (1 L)",
          slug: "fresh-juju-dhau-1l",
          description:
            "The king of yoghurt from Bhaktapur, set in traditional clay pots. Needs same-day cold delivery.",
          category: "groceries-fresh",
          priceNPR: 320,
          stock: 25,
          unit: "per pot",
          status: "PENDING_APPROVAL" as const,
          imageUrls: [`${IMG}/products/cold-chain.svg`],
        },
      ],
    },
    {
      user: { name: "Rajesh Tamang", email: "everest@bsawari.com", phone: "+977 9851098765" },
      verified: true,
      profile: {
        shopName: "Everest Electronics",
        slug: "everest-electronics",
        description:
          "Genuine phones, accessories and small appliances with official warranty. New Road's trusted counter since 2009.",
        logoUrl: `${IMG}/vendors/swifthaul.svg`,
        phone: "+977 9851098765",
        province: "Bagmati",
        district: "Kathmandu",
        municipality: "Kathmandu Metropolitan City",
        wardNo: 22,
        tole: "New Road",
        pickupLat: 27.7041,
        pickupLng: 85.3096,
      },
      products: [
        {
          name: "Wireless Earbuds — Soundcore R50i",
          slug: "wireless-earbuds-soundcore-r50i",
          description:
            "10 mm drivers, 30-hour battery with case, IPX5 water resistance. Sealed box with 1-year official warranty.",
          category: "electronics",
          priceNPR: 2999,
          stock: 35,
          unit: "per piece",
          status: "APPROVED" as const,
          imageUrls: [`${IMG}/products/fleet.svg`],
        },
        {
          name: "Power Bank 20,000 mAh — Fast Charge",
          slug: "power-bank-20000mah",
          description:
            "Dual USB-A + USB-C PD 22.5 W output. Loadshedding-proof your pocket. 6-month replacement warranty.",
          category: "electronics",
          priceNPR: 3450,
          stock: 50,
          unit: "per piece",
          status: "APPROVED" as const,
          imageUrls: [`${IMG}/products/fleet-alt.svg`],
        },
        {
          name: "Smart Watch — D20 Pro",
          slug: "smart-watch-d20-pro",
          description:
            "Budget fitness band with heart-rate, SpO2 and notification mirroring. Nepali + English interface.",
          category: "electronics",
          priceNPR: 1250,
          stock: 80,
          unit: "per piece",
          status: "REJECTED" as const,
          rejectionReason:
            "Listing photos are stock renders, not the actual product. Please upload real photos and resubmit.",
          imageUrls: [`${IMG}/products/last-mile.svg`],
        },
      ],
    },
    {
      user: { name: "Maya Gurung", email: "pokhara@bsawari.com", phone: "+977 9806543210" },
      verified: false, // pending vendor for the admin verification demo
      profile: {
        shopName: "Pokhara Handicrafts",
        slug: "pokhara-handicrafts",
        description:
          "Hand-woven dhaka, felt goods and lokta paper crafts made by a women's cooperative on the Lakeside.",
        logoUrl: `${IMG}/vendors/packright.svg`,
        phone: "+977 9806543210",
        province: "Gandaki",
        district: "Kaski",
        municipality: "Pokhara Metropolitan City",
        wardNo: 6,
        tole: "Lakeside",
        pickupLat: 28.2096,
        pickupLng: 83.9856,
      },
      products: [
        {
          name: "Dhaka Topi — Handloom",
          slug: "dhaka-topi-handloom",
          description:
            "Traditional dhaka topi woven on a handloom in Pokhara. Sizes 54–60 cm.",
          category: "handicrafts",
          priceNPR: 950,
          stock: 30,
          unit: "per piece",
          status: "PENDING_APPROVAL" as const,
          imageUrls: [`${IMG}/products/packaging.svg`],
        },
      ],
    },
  ];

  type SeededVendor = { profileId: string; products: Record<string, string> };
  const vendors: Record<string, SeededVendor> = {};

  for (const v of vendorDefs) {
    const user = await db.user.upsert({
      where: { email: v.user.email },
      update: {},
      create: {
        ...v.user,
        passwordHash: vendorHash,
        role: "VENDOR",
        status: v.verified ? "ACTIVE" : "PENDING",
      },
    });
    const profile = await db.vendorProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: { userId: user.id, isVerified: v.verified, ...v.profile },
    });

    const productIds: Record<string, string> = {};
    for (const p of v.products) {
      const { category, ...rest } = p;
      const product = await db.product.upsert({
        where: { slug: p.slug },
        update: {},
        create: {
          vendorId: profile.id,
          categoryId: categories[category],
          ...rest,
        },
      });
      productIds[p.slug] = product.id;
    }
    vendors[v.profile.slug] = { profileId: profile.id, products: productIds };
    console.log(`  ✓ ${v.profile.shopName} (${v.products.length} products)`);
  }

  // ── Riders ────────────────────────────────────────────────────────────
  const riderDefs = [
    {
      user: { name: "Ramesh Thapa", email: "ramesh@bsawari.com", phone: "+977 9818765432" },
      vehicleType: "MOTORCYCLE" as const,
      isActive: true,
      currentLat: 27.7102,
      currentLng: 85.3188,
    },
    {
      user: { name: "Sita Rai", email: "sita@bsawari.com", phone: "+977 9823456789" },
      vehicleType: "MOTORCYCLE" as const,
      isActive: true,
      currentLat: 27.6915,
      currentLng: 85.3206,
    },
    {
      user: { name: "Bikash Lama", email: "bikash@bsawari.com", phone: "+977 9845671234" },
      vehicleType: "VAN" as const,
      isActive: false,
    },
  ];

  const riders: Record<string, string> = {};
  for (const r of riderDefs) {
    const user = await db.user.upsert({
      where: { email: r.user.email },
      update: {},
      create: {
        ...r.user,
        passwordHash: riderHash,
        role: "RIDER",
        status: "ACTIVE",
      },
    });
    const profile = await db.riderProfile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        vehicleType: r.vehicleType,
        isActive: r.isActive,
        currentLat: r.currentLat,
        currentLng: r.currentLng,
        lastSeenAt: r.isActive ? minutesAgo(2) : null,
      },
    });
    riders[r.user.email] = profile.id;
    console.log(`  ✓ Rider ${r.user.name} (${r.vehicleType.toLowerCase()})`);
  }

  // ── Orders with timelines ─────────────────────────────────────────────
  const existingOrders = await db.order.count();
  if (existingOrders === 0) {
    const fresh = vendors["himalayan-fresh-mart"];
    const everest = vendors["everest-electronics"];

    type SeedOrder = {
      orderNo: string;
      vendorProfileId: string;
      items: { productId: string; quantity: number; unitPriceNPR: number }[];
      customerName: string;
      customerPhone: string;
      address: {
        province: string;
        district: string;
        municipality: string;
        wardNo: number;
        tole: string;
      };
      drop: { lat: number; lng: number };
      pickup: { lat: number; lng: number };
      paymentType: "COD" | "ESEWA" | "KHALTI";
      riderEmail?: string;
      // ordered list of [status, minutesAgo, note?]
      timeline: [OrderStatus, number, string?][];
    };

    const orders: SeedOrder[] = [
      {
        orderNo: "BSW-MK4T2P",
        vendorProfileId: fresh.profileId,
        items: [
          { productId: fresh.products["organic-vegetable-basket-5kg"], quantity: 2, unitPriceNPR: 850 },
          { productId: fresh.products["ilam-orthodox-tea-250g"], quantity: 1, unitPriceNPR: 675 },
        ],
        customerName: "Prakash Adhikari",
        customerPhone: "+977 9849001122",
        address: { province: "Bagmati", district: "Kathmandu", municipality: "Kathmandu Metropolitan City", wardNo: 3, tole: "Maharajgunj" },
        pickup: { lat: 27.6986, lng: 85.2936 },
        drop: { lat: 27.7361, lng: 85.3302 },
        paymentType: "COD",
        timeline: [["ORDERED", 35, "Order created — COD Rs. 2,375"]],
      },
      {
        orderNo: "BSW-7XQRN9",
        vendorProfileId: everest.profileId,
        items: [
          { productId: everest.products["wireless-earbuds-soundcore-r50i"], quantity: 1, unitPriceNPR: 2999 },
        ],
        customerName: "Anita Karki",
        customerPhone: "+977 9861445566",
        address: { province: "Bagmati", district: "Lalitpur", municipality: "Lalitpur Metropolitan City", wardNo: 4, tole: "Jhamsikhel" },
        pickup: { lat: 27.7041, lng: 85.3096 },
        drop: { lat: 27.6818, lng: 85.3128 },
        paymentType: "ESEWA",
        riderEmail: "sita@bsawari.com",
        timeline: [
          ["ORDERED", 95, "Order created — prepaid via eSewa"],
          ["ASSIGNED", 80, "Assigned to Sita Rai"],
        ],
      },
      {
        orderNo: "BSW-C2VH8M",
        vendorProfileId: fresh.profileId,
        items: [
          { productId: fresh.products["jumla-marsi-rice-5kg"], quantity: 1, unitPriceNPR: 1450 },
        ],
        customerName: "Dipesh Maharjan",
        customerPhone: "+977 9803221100",
        address: { province: "Bagmati", district: "Bhaktapur", municipality: "Bhaktapur Municipality", wardNo: 9, tole: "Dattatreya Square" },
        pickup: { lat: 27.6986, lng: 85.2936 },
        drop: { lat: 27.6722, lng: 85.4298 },
        paymentType: "COD",
        riderEmail: "ramesh@bsawari.com",
        timeline: [
          ["ORDERED", 130, "Order created — COD Rs. 1,450"],
          ["ASSIGNED", 115, "Assigned to Ramesh Thapa"],
          ["PICKED_UP", 70, "Collected from Kalimati pickup point"],
          ["EN_ROUTE", 55, "Heading to Bhaktapur via Araniko Highway"],
        ],
      },
      {
        orderNo: "BSW-JD5W3F",
        vendorProfileId: everest.profileId,
        items: [
          { productId: everest.products["power-bank-20000mah"], quantity: 2, unitPriceNPR: 3450 },
        ],
        customerName: "Suresh Khadka",
        customerPhone: "+977 9851776688",
        address: { province: "Bagmati", district: "Kathmandu", municipality: "Kathmandu Metropolitan City", wardNo: 32, tole: "Koteshwor" },
        pickup: { lat: 27.7041, lng: 85.3096 },
        drop: { lat: 27.6789, lng: 85.3494 },
        paymentType: "KHALTI",
        riderEmail: "ramesh@bsawari.com",
        timeline: [
          ["ORDERED", 60 * 26, "Order created — prepaid via Khalti"],
          ["ASSIGNED", 60 * 25, "Assigned to Ramesh Thapa"],
          ["PICKED_UP", 60 * 24, undefined],
          ["EN_ROUTE", 60 * 23.5, undefined],
          ["DELIVERED", 60 * 23, "Received by customer, signature taken"],
        ],
      },
      {
        orderNo: "BSW-P8KT6B",
        vendorProfileId: fresh.profileId,
        items: [
          { productId: fresh.products["ilam-orthodox-tea-250g"], quantity: 4, unitPriceNPR: 675 },
        ],
        customerName: "Roshni Lama",
        customerPhone: "+977 9808991133",
        address: { province: "Bagmati", district: "Kathmandu", municipality: "Budhanilkantha Municipality", wardNo: 11, tole: "Golfutar" },
        pickup: { lat: 27.6986, lng: 85.2936 },
        drop: { lat: 27.7654, lng: 85.3666 },
        paymentType: "COD",
        riderEmail: "sita@bsawari.com",
        timeline: [
          ["ORDERED", 60 * 50, "Order created — COD Rs. 2,700"],
          ["ASSIGNED", 60 * 49, "Assigned to Sita Rai"],
          ["PICKED_UP", 60 * 48, undefined],
          ["EN_ROUTE", 60 * 47.5, undefined],
          ["FAILED", 60 * 46, "Customer unreachable on phone, address gate locked"],
        ],
      },
    ];

    for (const o of orders) {
      const amountNPR = o.items.reduce(
        (sum, item) => sum + item.quantity * item.unitPriceNPR,
        0,
      );
      const lastStatus = o.timeline[o.timeline.length - 1][0];
      const order = await db.order.create({
        data: {
          orderNo: o.orderNo,
          vendorId: o.vendorProfileId,
          createdById: admin.id,
          customerName: o.customerName,
          customerPhone: o.customerPhone,
          ...o.address,
          pickupLat: o.pickup.lat,
          pickupLng: o.pickup.lng,
          dropLat: o.drop.lat,
          dropLng: o.drop.lng,
          paymentType: o.paymentType,
          amountNPR,
          status: lastStatus,
          createdAt: minutesAgo(o.timeline[0][1]),
          items: { create: o.items },
          ...(o.riderEmail
            ? {
                assignment: {
                  create: {
                    riderId: riders[o.riderEmail],
                    assignedAt: minutesAgo(
                      o.timeline.find(([s]) => s === "ASSIGNED")?.[1] ?? 0,
                    ),
                  },
                },
              }
            : {}),
        },
      });

      for (const [status, mins, note] of o.timeline) {
        await db.statusEvent.create({
          data: {
            orderId: order.id,
            status,
            note: note ?? null,
            changedById: admin.id,
            createdAt: minutesAgo(mins),
          },
        });
      }
    }
    console.log(`  ✓ ${orders.length} orders with status timelines`);
  }

  console.log("\nSeed complete. Logins:");
  console.log("  Admin:   admin@bsawari.com / " + PASSWORDS.admin);
  console.log("  Vendor:  freshmart@bsawari.com / " + PASSWORDS.vendor);
  console.log("  Vendor:  everest@bsawari.com / " + PASSWORDS.vendor);
  console.log("  Vendor (pending): pokhara@bsawari.com / " + PASSWORDS.vendor);
  console.log("  Rider:   ramesh@bsawari.com / " + PASSWORDS.rider);
  console.log("  Rider:   sita@bsawari.com / " + PASSWORDS.rider);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
