import type { Metadata } from "next";

import { ProfileForm } from "@/components/dashboard/profile-form";
import { requireVendor } from "@/lib/auth/guards";
import { getVendorProfileForEdit } from "@/lib/data/vendor";
import { NEPAL_PROVINCES } from "@/lib/nepal";

export const metadata: Metadata = { title: "Shop profile" };

export default async function VendorProfilePage() {
  const { profile } = await requireVendor();
  const p = await getVendorProfileForEdit(profile.id);

  const province = p?.province;
  const validProvince =
    province && (NEPAL_PROVINCES as readonly string[]).includes(province)
      ? (province as (typeof NEPAL_PROVINCES)[number])
      : undefined;

  return (
    <div className="mx-auto w-full max-w-2xl space-y-6">
      <div>
        <p className="text-xs font-medium tracking-[0.18em] text-muted-foreground uppercase">
          Settings
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold">Shop profile</h1>
      </div>

      <ProfileForm
        defaultValues={{
          shopName: p?.shopName ?? "",
          description: p?.description ?? "",
          phone: p?.phone ?? "",
          logoUrl: p?.logoUrl ?? "",
          province: validProvince,
          district: p?.district ?? "",
          municipality: p?.municipality ?? "",
          wardNo: p?.wardNo ?? undefined,
          tole: p?.tole ?? "",
        }}
      />
    </div>
  );
}
