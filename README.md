# bSawari — Delivery operations platform for Nepal

A role-based logistics app where **vendors** upload products, **dispatch admins**
approve them and create orders, **riders** deliver them with live Google-Maps
routing, and everyone watches status change **live** on a shared timeline.

No public marketplace or customer self-checkout — the customer is captured as
order data and gets a read-only public tracking link by SMS.

## Stack

- **Next.js 16** (App Router) + **React 19** + **TypeScript** (strict)
- **Tailwind CSS v4** + shadcn/ui (Radix) — clean sans-serif operational UI
- **PostgreSQL** via **Prisma 7** (driver adapter `@prisma/adapter-pg`)
- **Auth.js v5** (credentials, JWT) with three roles enforced server-side
- **Framer Motion** for subtle motion; **lucide-react** icons
- **Server-Sent Events** for live status streaming (in-process event bus)
- **Google Maps** JS + Geocoding + Directions (graceful placeholders without a key)
- Swappable adapters for **storage**, **email**, **SMS** (Sparrow), **payments**
  (eSewa / Khalti / COD)

## The delivery lifecycle (single source of truth)

```
PENDING_APPROVAL → APPROVED         (product)
ORDERED → ASSIGNED → PICKED_UP → EN_ROUTE → DELIVERED
                                    ↘ FAILED / RETURNED
```

Every status change is appended to a `StatusEvent` timeline (who, what, when)
and published to a realtime bus. Vendor, admin and rider all read the same
history; their "live" view is that timeline streamed over SSE.

## Quick start (under 5 minutes)

```bash
# 1. Install deps
npm install

# 2. Configure env
cp .env.example .env
#   - set DATABASE_URL to your Postgres
#   - generate AUTH_SECRET:
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# 3. Migrate + seed
npm run db:migrate      # applies schema
npm run db:seed         # demo vendors, riders, products, orders

# 4. Run
npm run dev             # http://localhost:3000
```

> Prisma 7 note: the connection URL lives in `prisma.config.ts`, not the schema.
> The generated client lives under `src/generated/prisma` and is regenerated on
> `postinstall`.

## Seed logins

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@bsawari.com` | `Admin123!` |
| Vendor (verified) | `freshmart@bsawari.com` | `Vendor123!` |
| Vendor (verified) | `everest@bsawari.com` | `Vendor123!` |
| Vendor (pending) | `pokhara@bsawari.com` | `Vendor123!` |
| Rider | `ramesh@bsawari.com` | `Rider123!` |
| Rider | `sita@bsawari.com` | `Rider123!` |

## End-to-end demo flow

1. **Vendor** (`freshmart`) → Add product → it's `Pending approval`.
2. **Admin** → Product approvals → Approve it.
3. **Admin** → Orders → Create order (pick vendor, product, customer, Nepali
   address, COD/eSewa/Khalti). Drop-off is geocoded.
4. **Admin** → open the order → Assign a rider (riders show current load).
5. **Rider** → My deliveries → Accept → Picked up → En route → Delivered
   (with optional proof photo). Location is shared live while active.
6. **Vendor** watches the same order's status update **live** on their
   dashboard. The customer can watch it at `/track/<token>` (SMS link).

## Roles & access

| Capability | Vendor | Admin | Rider |
| --- | :-: | :-: | :-: |
| Upload / edit own products | ✅ | — | — |
| See own orders (live) | ✅ | — | — |
| Approve / reject products | — | ✅ | — |
| Create orders, assign riders | — | ✅ | — |
| Change any delivery status | — | ✅ | own only |
| Manage vendors & riders | — | ✅ | — |
| See assigned deliveries + map | — | — | ✅ |
| Share live location | — | — | ✅ |

Enforced **server-side**: `src/proxy.ts` (route walls), `src/lib/auth/guards.ts`
(per-page/action role + ownership checks), and `canTransition()` in
`src/lib/orders/lifecycle.ts` (status state machine).

## Nepal localisation

- **Currency:** NPR, `Rs. 1,250` (no decimals) via `formatNPR`.
- **Addresses:** Province → District → Municipality → Ward → Tole, seeded with
  all 7 provinces and their districts (`src/lib/nepal.ts`).
- **Phones:** `+977`, 10-digit mobile validation.
- **Payments:** COD (default), eSewa, Khalti (`src/lib/payments`).
- **SMS:** Sparrow SMS adapter (`src/lib/sms`) — console driver in dev.
- **i18n:** English strings centralised in `src/lib/i18n/strings.ts`, ready for
  Nepali.

## Google Maps

Set `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` (browser, restrict to your domain) and
`GOOGLE_MAPS_API_KEY` (server, for Geocoding + Directions). Without them the app
runs fine — maps show a labelled placeholder and orders store a null drop-off.

Enable these APIs on the key: **Maps JavaScript**, **Geocoding**, **Directions**.

## Swappable adapters

Each external service is behind a single util so you can change providers
without touching call sites — set the matching `*_DRIVER` env var:

| Concern | Util | Dev default | Production options |
| --- | --- | --- | --- |
| Image storage | `uploadFile()` | local disk | Cloudinary, S3 |
| Email | `sendEmail()` | console | Resend, SMTP |
| SMS | `sendSms()` | console | Sparrow SMS |
| Payments | `initiatePayment()` | COD | eSewa, Khalti |

## Scripts

| Script | Does |
| --- | --- |
| `npm run dev` | Dev server (Turbopack) |
| `npm run build` | Production build |
| `npm run db:migrate` | Apply Prisma migrations |
| `npm run db:seed` | Seed demo data |
| `npm run db:studio` | Prisma Studio |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |

## Project layout

```
src/
  app/
    (public)/        landing + auth-aware shell
    (auth)/          login, register (vendor self-signup)
    (vendor)/        vendor dashboard (products, orders, analytics, profile)
    (admin)/         admin panel (approvals, orders, vendors, riders, map, categories)
    (rider)/         mobile-first rider app (deliveries, history, profile)
    track/[token]/   public read-only tracking
    api/
      orders/[id]/events     authed SSE
      track/[token]/events   public SSE
  components/        ui (shadcn), dashboard, admin, rider, maps, motion
  lib/
    actions/         server actions (auth, vendor, admin, rider)
    data/            typed read queries per role
    orders/          lifecycle state machine + transition recorder
    realtime/        in-process event bus
    maps/            geocoding + directions
    nepal.ts         provinces/districts + address helpers
```
