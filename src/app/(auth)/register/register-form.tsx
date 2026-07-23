"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";
import { useState, useTransition } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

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
import { registerAction } from "@/lib/actions/auth";
import { NEPAL_DISTRICTS, NEPAL_PROVINCES, type Province } from "@/lib/nepal";
import { registerSchema, type RegisterInput } from "@/lib/validations/auth";

export function RegisterForm() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      shopName: "",
      description: "",
      province: undefined,
      district: "",
      municipality: "",
      wardNo: undefined,
      tole: "",
    },
  });

  const province = useWatch({ control, name: "province" }) as
    | Province
    | undefined;
  const districts = province ? NEPAL_DISTRICTS[province] : [];

  if (submitted) {
    return (
      <div className="flex flex-col items-center gap-3 py-6 text-center">
        <CheckCircle2 className="size-10 text-green-600" aria-hidden />
        <h2 className="text-lg font-semibold">Registration received</h2>
        <p className="text-sm text-muted-foreground">
          Thanks for joining bSawari. Your shop is{" "}
          <strong>pending verification</strong> — our team reviews every vendor
          before they go live. We&apos;ll notify you once approved, and you can
          then{" "}
          <Link href="/login" className="underline underline-offset-4">
            log in
          </Link>{" "}
          to upload products.
        </p>
      </div>
    );
  }

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    startTransition(async () => {
      const result = await registerAction(values);
      if (result.ok) {
        setSubmitted(true);
      } else {
        setServerError(result.error);
      }
    });
  });

  const fieldError = (message?: string) =>
    message ? <p className="text-sm text-destructive">{message}</p> : null;

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      <div className="space-y-2">
        <Label htmlFor="name">Your full name</Label>
        <Input id="name" autoComplete="name" {...register("name")} />
        {fieldError(errors.name?.message)}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder="you@shop.com"
            {...register("email")}
          />
          {fieldError(errors.email?.message)}
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Mobile (+977)</Label>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            placeholder="98XXXXXXXX"
            {...register("phone")}
          />
          {fieldError(errors.phone?.message)}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
            {...register("password")}
          />
          {fieldError(errors.password?.message)}
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            {...register("confirmPassword")}
          />
          {fieldError(errors.confirmPassword?.message)}
        </div>
      </div>

      <Separator className="my-2" />

      <div className="space-y-2">
        <Label htmlFor="shopName">Shop name</Label>
        <Input
          id="shopName"
          placeholder="e.g. Himalayan Fresh Mart"
          {...register("shopName")}
        />
        {fieldError(errors.shopName?.message)}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="province">Province</Label>
          <Controller
            control={control}
            name="province"
            render={({ field }) => (
              <Select
                value={field.value ?? ""}
                onValueChange={(v) => {
                  field.onChange(v);
                  setValue("district", ""); // reset dependent district
                }}
              >
                <SelectTrigger id="province" className="w-full" aria-invalid={!!errors.province}>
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
          {fieldError(errors.province?.message)}
        </div>
        <div className="space-y-2">
          <Label htmlFor="district">District</Label>
          <Controller
            control={control}
            name="district"
            render={({ field }) => (
              <Select
                value={field.value}
                onValueChange={field.onChange}
                disabled={!province}
              >
                <SelectTrigger id="district" className="w-full" aria-invalid={!!errors.district}>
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
          {fieldError(errors.district?.message)}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-[2fr_1fr]">
        <div className="space-y-2">
          <Label htmlFor="municipality">Municipality / Metropolitan</Label>
          <Input
            id="municipality"
            placeholder="e.g. Kathmandu Metropolitan City"
            {...register("municipality")}
          />
          {fieldError(errors.municipality?.message)}
        </div>
        <div className="space-y-2">
          <Label htmlFor="wardNo">Ward No.</Label>
          <Input
            id="wardNo"
            type="number"
            inputMode="numeric"
            min="1"
            max="35"
            {...register("wardNo")}
          />
          {fieldError(errors.wardNo?.message)}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="tole">Tole / Street (optional)</Label>
        <Input id="tole" placeholder="e.g. Kalimati" {...register("tole")} />
        {fieldError(errors.tole?.message)}
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">What does your shop sell? (optional)</Label>
        <Textarea
          id="description"
          rows={3}
          placeholder="Groceries, electronics, handicrafts…"
          {...register("description")}
        />
        {fieldError(errors.description?.message)}
      </div>

      {serverError && (
        <p role="alert" className="text-sm text-destructive">
          {serverError}
        </p>
      )}

      <Button type="submit" variant="brand" className="w-full" disabled={isPending}>
        {isPending && <Loader2 className="animate-spin" aria-hidden />}
        {isPending ? "Creating account…" : "Create vendor account"}
      </Button>
    </form>
  );
}
