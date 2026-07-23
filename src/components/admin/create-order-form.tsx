"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useTransition } from "react";
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { OrderFormVendor } from "@/lib/data/admin";
import { createOrderAction } from "@/lib/actions/admin";
import { formatNPR } from "@/lib/format";
import { NEPAL_DISTRICTS, NEPAL_PROVINCES, type Province } from "@/lib/nepal";
import {
  createOrderSchema,
  type CreateOrderInput,
} from "@/lib/validations/order";

export function CreateOrderForm({ vendors }: { vendors: OrderFormVendor[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    setValue,
    formState: { errors },
  } = useForm<CreateOrderInput>({
    resolver: zodResolver(createOrderSchema),
    defaultValues: {
      vendorId: "",
      customerName: "",
      customerPhone: "",
      province: undefined,
      district: "",
      municipality: "",
      wardNo: undefined,
      tole: "",
      addressNote: "",
      paymentType: "COD",
      items: [{ productId: "", quantity: 1 }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "items" });
  const vendorId = useWatch({ control, name: "vendorId" });
  const province = useWatch({ control, name: "province" }) as Province | undefined;
  const items = useWatch({ control, name: "items" });

  const products = useMemo(
    () => vendors.find((v) => v.id === vendorId)?.products ?? [],
    [vendors, vendorId],
  );
  const districts = province ? NEPAL_DISTRICTS[province] : [];

  const priceById = useMemo(
    () => new Map(products.map((p) => [p.id, p.priceNPR])),
    [products],
  );
  const total = (items ?? []).reduce(
    (sum, it) => sum + (priceById.get(it.productId) ?? 0) * (Number(it.quantity) || 0),
    0,
  );

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await createOrderAction(values);
      if (result.ok && result.data) {
        toast.success("Order created");
        router.push(`/admin/orders/${result.data.orderId}`);
        router.refresh();
      } else if (!result.ok) {
        toast.error(result.error);
      }
    });
  });

  const fieldError = (message?: string) =>
    message ? <p className="text-sm text-destructive">{message}</p> : null;

  return (
    <form onSubmit={onSubmit} className="space-y-6" noValidate>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Products</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="co-vendor">Vendor</Label>
            <Controller
              control={control}
              name="vendorId"
              render={({ field }) => (
                <Select
                  value={field.value}
                  onValueChange={(v) => {
                    field.onChange(v);
                    // Reset items when vendor changes (products differ).
                    setValue("items", [{ productId: "", quantity: 1 }]);
                  }}
                >
                  <SelectTrigger id="co-vendor" className="w-full" aria-invalid={!!errors.vendorId}>
                    <SelectValue placeholder="Choose a vendor" />
                  </SelectTrigger>
                  <SelectContent>
                    {vendors.map((v) => (
                      <SelectItem key={v.id} value={v.id}>
                        {v.shopName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {fieldError(errors.vendorId?.message)}
          </div>

          {vendorId && (
            <div className="space-y-3">
              {fields.map((f, i) => (
                <div key={f.id} className="flex items-end gap-2">
                  <div className="flex-1 space-y-1.5">
                    {i === 0 && <Label>Product</Label>}
                    <Controller
                      control={control}
                      name={`items.${i}.productId`}
                      render={({ field }) => (
                        <Select value={field.value} onValueChange={field.onChange}>
                          <SelectTrigger className="w-full">
                            <SelectValue placeholder="Select product" />
                          </SelectTrigger>
                          <SelectContent>
                            {products.map((p) => (
                              <SelectItem key={p.id} value={p.id}>
                                {p.name} · {formatNPR(p.priceNPR)}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                  <div className="w-20 space-y-1.5">
                    {i === 0 && <Label>Qty</Label>}
                    <Input
                      type="number"
                      min="1"
                      inputMode="numeric"
                      {...register(`items.${i}.quantity`)}
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => remove(i)}
                    disabled={fields.length === 1}
                    aria-label="Remove item"
                  >
                    <Trash2 className="text-destructive" />
                  </Button>
                </div>
              ))}
              {fieldError(errors.items?.message)}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => append({ productId: "", quantity: 1 })}
              >
                <Plus /> Add item
              </Button>
              <div className="flex justify-between border-t pt-3 font-semibold">
                <span>Total</span>
                <span className="tabular-nums">{formatNPR(total)}</span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Customer &amp; delivery</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="co-name">Customer name</Label>
              <Input id="co-name" aria-invalid={!!errors.customerName} {...register("customerName")} />
              {fieldError(errors.customerName?.message)}
            </div>
            <div className="space-y-2">
              <Label htmlFor="co-phone">Customer phone (+977)</Label>
              <Input id="co-phone" type="tel" placeholder="98XXXXXXXX" aria-invalid={!!errors.customerPhone} {...register("customerPhone")} />
              {fieldError(errors.customerPhone?.message)}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="co-province">Province</Label>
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
                    <SelectTrigger id="co-province" className="w-full" aria-invalid={!!errors.province}>
                      <SelectValue placeholder="Province" />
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
              <Label htmlFor="co-district">District</Label>
              <Controller
                control={control}
                name="district"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange} disabled={!province}>
                    <SelectTrigger id="co-district" className="w-full" aria-invalid={!!errors.district}>
                      <SelectValue placeholder={province ? "District" : "Pick province"} />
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
              <Label htmlFor="co-municipality">Municipality / Metropolitan</Label>
              <Input id="co-municipality" aria-invalid={!!errors.municipality} {...register("municipality")} />
              {fieldError(errors.municipality?.message)}
            </div>
            <div className="space-y-2">
              <Label htmlFor="co-ward">Ward No.</Label>
              <Input id="co-ward" type="number" min="1" max="35" inputMode="numeric" aria-invalid={!!errors.wardNo} {...register("wardNo")} />
              {fieldError(errors.wardNo?.message)}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="co-tole">Tole / Street</Label>
              <Input id="co-tole" {...register("tole")} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="co-payment">Payment</Label>
              <Controller
                control={control}
                name="paymentType"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="co-payment" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="COD">Cash on Delivery</SelectItem>
                      <SelectItem value="ESEWA">eSewa (prepaid)</SelectItem>
                      <SelectItem value="KHALTI">Khalti (prepaid)</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="co-note">Address note (optional)</Label>
            <Textarea id="co-note" rows={2} placeholder="Landmark, gate colour, delivery instructions…" {...register("addressNote")} />
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-2">
        <Button type="submit" variant="brand" disabled={isPending}>
          {isPending && <Loader2 className="animate-spin" aria-hidden />}
          Create order
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.push("/admin/orders")} disabled={isPending}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
