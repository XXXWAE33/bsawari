import { Bike, Mail, Phone } from "lucide-react";
import type { Metadata } from "next";

import { AvailabilityToggle } from "@/components/rider/availability-toggle";
import { Card, CardContent } from "@/components/ui/card";
import { requireRider } from "@/lib/auth/guards";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Profile" };

export default async function RiderProfilePage() {
  const { session, profile } = await requireRider();
  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, phone: true },
  });

  return (
    <div className="mx-auto w-full max-w-lg space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Account
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold">Profile</h1>
      </div>

      <AvailabilityToggle isActive={profile.isActive} />

      <Card>
        <CardContent className="space-y-3 pt-6 text-sm">
          <p className="font-semibold">{user?.name}</p>
          <p className="flex items-center gap-2 text-muted-foreground">
            <Mail className="size-4" aria-hidden />
            {user?.email}
          </p>
          {user?.phone && (
            <p className="flex items-center gap-2 text-muted-foreground">
              <Phone className="size-4" aria-hidden />
              {user.phone}
            </p>
          )}
          <p className="flex items-center gap-2 text-muted-foreground capitalize">
            <Bike className="size-4" aria-hidden />
            {profile.vehicleType.toLowerCase()}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
