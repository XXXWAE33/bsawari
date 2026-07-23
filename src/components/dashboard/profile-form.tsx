"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ImagePlus, Loader2, X } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import {
  updateVendorProfileAction,
  uploadImageAction,
} from "@/lib/actions/vendor";
import { NEPAL_DISTRICTS, NEPAL_PROVINCES, type Province } from "@/lib/nepal";
import {
  vendorProfileSchema,
  type VendorProfileInput,
} from "@/lib/validations/product";

export function ProfileForm({
  defaultValues,
}: {
  defaultValues: VendorProfileInput;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<VendorProfileInput>({
    resolver: zodResolver(vendorProfileSchema),
    defaultValues,
  });

  const logoUrl = useWatch({ control, name: "logoUrl" });
  const province = useWatch({ control, name: "province" }) as Province | undefined;
  const districts = province ? NEPAL_DISTRICTS[province] : [];

  const handleLogo = async (files: FileList | null) => {
    const file = files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.set("file", file);
      formData.set("kind", "logo");
      const result = await uploadImageAction(formData);
      if (result.ok && result.data) {
        setValue("logoUrl", result.data.url, { shouldValidate: true });
      } else if (!result.ok) {
        toast.error(result.error);
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await updateVendorProfileAction(values);
      if (result.ok) {
        toast.success("Profile saved");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  });

  const fieldError = (message?: string) =>
    message ? <p className="text-sm text-destructive">{message}</p> : null;

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <div className="space-y-2">
        <Label>Shop logo</Label>
        <div className="flex items-center gap-4">
          <div className="relative size-20 shrink-0 overflow-hidden rounded-xl border bg-muted">
            {logoUrl ? (
              <>
                <Image src={logoUrl} alt="Shop logo" fill sizes="80px" className="object-cover" />
                <button
                  type="button"
                  onClick={() => setValue("logoUrl", "")}
                  aria-label="Remove logo"
                  className="absolute top-1 right-1 rounded-full bg-black/70 p-0.5 text-white"
                >
                  <X className="size-3" />
                </button>
              </>
            ) : (
              <div className="grid h-full place-items-center text-muted-foreground">
                <ImagePlus className="size-6" aria-hidden />
              </div>
            )}
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
          >
            {uploading && <Loader2 className="animate-spin" aria-hidden />}
            {uploading ? "Uploading…" : "Upload logo"}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="sr-only"
            aria-label="Upload logo"
            onChange={(e) => handleLogo(e.target.files)}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="vp-name">Shop name</Label>
        <Input id="vp-name" aria-invalid={!!errors.shopName} {...register("shopName")} />
        {fieldError(errors.shopName?.message)}
      </div>

      <div className="space-y-2">
        <Label htmlFor="vp-desc">Description</Label>
        <Textarea id="vp-desc" rows={4} {...register("description")} />
        {fieldError(errors.description?.message)}
      </div>

      <div className="space-y-2">
        <Label htmlFor="vp-phone">Contact phone (+977)</Label>
        <Input id="vp-phone" type="tel" placeholder="98XXXXXXXX" aria-invalid={!!errors.phone} {...register("phone")} />
        {fieldError(errors.phone?.message)}
      </div>

      <Separator />

      <div>
        <h2 className="text-sm font-semibold">Pickup address</h2>
        <p className="text-xs text-muted-foreground">
          Where riders collect orders from your shop.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="vp-province">Province</Label>
          <Controller
            control={control}
            name="province"
            render={({ field }) => (
              <Select
                value={field.value ?? ""}
                onValueChange={(v) => {
                  field.onChange(v);
                  setValue("district", "");
                }}
              >
                <SelectTrigger id="vp-province" className="w-full">
                  <SelectValue placeholder="Select province" />
                </SelectTrigger>
                <SelectContent>
                  {NEPAL_PROVINCES.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="vp-district">District</Label>
          <Controller
            control={control}
            name="district"
            render={({ field }) => (
              <Select value={field.value || ""} onValueChange={field.onChange} disabled={!province}>
                <SelectTrigger id="vp-district" className="w-full">
                  <SelectValue placeholder={province ? "Select district" : "Pick province first"} />
                </SelectTrigger>
                <SelectContent>
                  {districts.map((d) => (
                    <SelectItem key={d} value={d}>
                      {d}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <div className="space-y-2">
          <Label htmlFor="vp-municipality">Municipality / Metropolitan</Label>
          <Input id="vp-municipality" {...register("municipality")} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="vp-ward">Ward No.</Label>
          <Input id="vp-ward" type="number" min="1" max="35" inputMode="numeric" {...register("wardNo")} />
          {fieldError(errors.wardNo?.message)}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="vp-tole">Tole / Street</Label>
        <Input id="vp-tole" {...register("tole")} />
      </div>

      <Button type="submit" variant="brand" disabled={isPending || uploading}>
        {isPending && <Loader2 className="animate-spin" aria-hidden />}
        Save profile
      </Button>
    </form>
  );
}
