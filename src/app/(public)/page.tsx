import {
  ArrowRight,
  Bike,
  ClipboardCheck,
  MapPin,
  PackageCheck,
  Radio,
  Store,
} from "lucide-react";
import Link from "next/link";

import { Reveal, RevealGroup, RevealItem } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ORDER_FLOW } from "@/lib/orders/lifecycle";
import { ORDER_STATUS_LABEL } from "@/lib/orders/lifecycle";

const ROLES = [
  {
    icon: Store,
    title: "Vendors",
    body: "Upload products, get them approved, and watch each order move through delivery — live, on one dashboard.",
  },
  {
    icon: ClipboardCheck,
    title: "Dispatch admins",
    body: "Approve products, create orders, assign the right rider, and steer every delivery from a single control room.",
  },
  {
    icon: Bike,
    title: "Riders",
    body: "See pickup and drop-off on the map, follow the route, and update status with one tap from your phone.",
  },
] as const;

const FEATURES = [
  {
    icon: Radio,
    title: "Live status timeline",
    body: "Every status change is written once and streamed to vendor, admin and rider — one shared source of truth.",
  },
  {
    icon: MapPin,
    title: "Maps-native dispatch",
    body: "Nepali addresses geocoded to coordinates, pickup → drop-off routes with distance and ETA, live rider locations.",
  },
  {
    icon: PackageCheck,
    title: "Built for Nepal",
    body: "Rupee pricing, +977 numbers, province-to-ward addresses, and COD, eSewa & Khalti payments out of the box.",
  },
] as const;

export default function LandingPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b bg-gradient-to-b from-brand/8 to-transparent">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground">
                <span className="size-1.5 rounded-full bg-brand" /> Delivery
                operations platform · Nepal
              </span>
            </Reveal>
            <Reveal delay={0.05}>
              <h1 className="mt-6 font-display text-4xl tracking-tight sm:text-6xl">
                From shop shelf to{" "}
                <span className="text-brand">doorstep</span>, tracked every step.
              </h1>
            </Reveal>
            <Reveal delay={0.1}>
              <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                bSawari connects vendors, dispatch admins and riders on one
                live system — product approval, order assignment and real-time
                delivery tracking across Nepal.
              </p>
            </Reveal>
            <Reveal delay={0.15}>
              <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild size="xl" variant="brand">
                  <Link href="/register">
                    Register your shop <ArrowRight />
                  </Link>
                </Button>
                <Button asChild size="xl" variant="outline">
                  <Link href="/login">Log in</Link>
                </Button>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Roles */}
      <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
        <Reveal className="mx-auto max-w-xl text-center">
          <h2 className="font-display text-3xl tracking-tight">
            One platform, three roles
          </h2>
          <p className="mt-3 text-muted-foreground">
            Each role sees exactly what it needs — and nothing it doesn&apos;t.
          </p>
        </Reveal>
        <RevealGroup className="mt-12 grid gap-5 md:grid-cols-3">
          {ROLES.map((role) => (
            <RevealItem key={role.title}>
              <Card className="h-full">
                <CardContent className="space-y-3 pt-6">
                  <span className="grid size-11 place-items-center rounded-xl bg-brand/10 text-brand">
                    <role.icon className="size-5" aria-hidden />
                  </span>
                  <h3 className="font-display text-lg font-semibold">
                    {role.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {role.body}
                  </p>
                </CardContent>
              </Card>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {/* Lifecycle */}
      <section className="border-y bg-card">
        <div className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
          <Reveal className="mx-auto max-w-xl text-center">
            <h2 className="font-display text-3xl tracking-tight">
              The delivery lifecycle
            </h2>
            <p className="mt-3 text-muted-foreground">
              A single status flow everyone reads from — no two systems
              disagreeing about where a parcel is.
            </p>
          </Reveal>
          <Reveal className="mt-12">
            <ol className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {ORDER_FLOW.map((status, i) => (
                <li key={status} className="flex items-center gap-2 sm:gap-3">
                  <span className="rounded-full border bg-background px-3.5 py-1.5 text-sm font-medium">
                    {ORDER_STATUS_LABEL[status]}
                  </span>
                  {i < ORDER_FLOW.length - 1 && (
                    <ArrowRight
                      className="size-4 text-muted-foreground"
                      aria-hidden
                    />
                  )}
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto w-full max-w-6xl px-4 py-20 sm:px-6">
        <RevealGroup className="grid gap-5 md:grid-cols-3">
          {FEATURES.map((f) => (
            <RevealItem key={f.title}>
              <Card className="h-full">
                <CardContent className="space-y-3 pt-6">
                  <f.icon className="size-6 text-brand" aria-hidden />
                  <h3 className="font-display text-lg font-semibold">
                    {f.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {f.body}
                  </p>
                </CardContent>
              </Card>
            </RevealItem>
          ))}
        </RevealGroup>
      </section>

      {/* CTA */}
      <section className="border-t bg-gradient-to-b from-transparent to-brand/8">
        <div className="mx-auto w-full max-w-3xl px-4 py-20 text-center sm:px-6">
          <Reveal>
            <h2 className="font-display text-3xl tracking-tight sm:text-4xl">
              Start dispatching in minutes
            </h2>
            <p className="mx-auto mt-4 max-w-md text-muted-foreground">
              Register your shop and our team verifies you — usually within one
              business day. Riders and admins are onboarded by the bSawari team.
            </p>
            <Button asChild size="xl" variant="brand" className="mt-8">
              <Link href="/register">
                Register your shop <ArrowRight />
              </Link>
            </Button>
          </Reveal>
        </div>
      </section>
    </>
  );
}
