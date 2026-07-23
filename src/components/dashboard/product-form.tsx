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
import { Textarea } from "@/components/ui/textarea";
import {
  createProductAction,
  updateProductAction,
  uploadImageAction,
} from "@/lib/actions/vendor";
import { slugify } from "@/lib/slug";
import { productSchema, type ProductInput } from "@/lib/validations/product";

type Category = { id: string; name: string };

type ProductFormProps = {
  categories: Category[];
  productId?: string;
  defaultValues?: Partial<ProductInput>;
};

const EMPTY: ProductInput = {
  name: "",
  slug: "",
  description: "",
  categoryId: "",
  priceNPR: 0,
  stock: 0,
  unit: "",
  imageUrls: [],
};

const UNITS = ["per piece", "per kg", "per dozen", "per litre", "per pack", "per basket"];

export function ProductForm({
  categories,
  productId,
  defaultValues,
}: ProductFormProps) {
  const router = useRouter();
  const isEdit = !!productId;
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const slugTouched = useRef(isEdit);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    formState: { errors },
  } = useForm<ProductInput>({
    resolver: zodResolver(productSchema),
    defaultValues: { ...EMPTY, ...defaultValues },
  });

  const imageUrls = useWatch({ control, name: "imageUrls" });
  const nameField = register("name");
  const slugField = register("slug");

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const room = 6 - getValues("imageUrls").length;
    if (room <= 0) {
      toast.error("Up to 6 images per product.");
      return;
    }
    setUploading(true);
    try {
      for (const file of Array.from(files).slice(0, room)) {
        const formData = new FormData();
        formData.set("file", file);
        formData.set("kind", "product");
        const result = await uploadImageAction(formData);
        if (result.ok && result.data) {
          setValue("imageUrls", [...getValues("imageUrls"), result.data.url], {
            shouldValidate: true,
          });
        } else if (!result.ok) {
          toast.error(result.error, { description: file.name });
        }
      }
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeImage = (url: string) => {
    setValue(
      "imageUrls",
      getValues("imageUrls").filter((u) => u !== url),
      { shouldValidate: true },
    );
  };

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const result = isEdit
        ? await updateProductAction(productId, values)
        : await createProductAction(values);
      if (result.ok) {
        toast.success(isEdit ? "Product updated" : "Product submitted for approval", {
          description: values.name,
        });
        router.push("/dashboard/products");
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
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="pf-name">Product name</Label>
            <Input
              id="pf-name"
              placeholder="e.g. Organic Vegetable Basket (5 kg)"
              aria-invalid={!!errors.name}
              {...nameField}
              onChange={(e) => {
                void nameField.onChange(e);
                if (!slugTouched.current) {
                  setValue("slug", slugify(e.target.value));
                }
              }}
            />
            {fieldError(errors.name?.message)}
          </div>

          <div className="space-y-2">
            <Label htmlFor="pf-slug">
              URL slug{" "}
              <span className="font-normal text-muted-foreground">
                (auto-generated)
              </span>
            </Label>
            <Input
              id="pf-slug"
              aria-invalid={!!errors.slug}
              {...slugField}
              onChange={(e) => {
                void slugField.onChange(e);
                slugTouched.current = true;
              }}
            />
            {fieldError(errors.slug?.message)}
          </div>

          <div className="space-y-2">
            <Label htmlFor="pf-description">Description</Label>
            <Textarea
              id="pf-description"
              rows={7}
              placeholder="What it is, quality, sourcing, packaging…"
              aria-invalid={!!errors.description}
              {...register("description")}
            />
            {fieldError(errors.description?.message)}
          </div>

          <div className="space-y-2">
            <Label>Images</Label>
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {imageUrls.map((url, i) => (
                <div
                  key={url}
                  className="group relative aspect-square overflow-hidden rounded-lg border bg-muted"
                >
                  <Image src={url} alt={`Image ${i + 1}`} fill sizes="120px" className="object-cover" />
                  {i === 0 && (
                    <span className="absolute bottom-1 left-1 rounded bg-black/70 px-1.5 py-0.5 text-[0.6rem] font-medium tracking-wide text-white uppercase">
                      Cover
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeImage(url)}
                    aria-label={`Remove image ${i + 1}`}
                    className="absolute top-1 right-1 rounded-full bg-black/70 p-1 text-white opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100"
                  >
                    <X className="size-3.5" />
                  </button>
                </div>
              ))}
              {imageUrls.length < 6 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploading}
                  className="flex aspect-square flex-col items-center justify-center gap-1.5 rounded-lg border border-dashed text-muted-foreground transition-colors hover:border-ring hover:text-foreground disabled:opacity-50"
                >
                  {uploading ? (
                    <Loader2 className="size-5 animate-spin" aria-hidden />
                  ) : (
                    <ImagePlus className="size-5" aria-hidden />
                  )}
                  <span className="text-xs">{uploading ? "Uploading…" : "Add image"}</span>
                </button>
              )}
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/avif"
              multiple
              className="sr-only"
              aria-label="Upload product images"
              onChange={(e) => handleFiles(e.target.files)}
            />
            <p className="text-xs text-muted-foreground">
              JPEG, PNG, WebP or AVIF, up to 4 MB each, max 6. First image is the cover.
            </p>
            {fieldError(errors.imageUrls?.message)}
          </div>
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="pf-category">Category</Label>
            <Controller
              control={control}
              name="categoryId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger id="pf-category" className="w-full" aria-invalid={!!errors.categoryId}>
                    <SelectValue placeholder="Pick a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            {fieldError(errors.categoryId?.message)}
          </div>

          <div className="space-y-2">
            <Label htmlFor="pf-price">Price (Rs.)</Label>
            <Input
              id="pf-price"
              type="number"
              step="1"
              min="0"
              inputMode="numeric"
              aria-invalid={!!errors.priceNPR}
              {...register("priceNPR")}
            />
            {fieldError(errors.priceNPR?.message)}
          </div>

          <div className="space-y-2">
            <Label htmlFor="pf-unit">Unit (optional)</Label>
            <Controller
              control={control}
              name="unit"
              render={({ field }) => (
                <Select value={field.value || ""} onValueChange={field.onChange}>
                  <SelectTrigger id="pf-unit" className="w-full">
                    <SelectValue placeholder="e.g. per kg" />
                  </SelectTrigger>
                  <SelectContent>
                    {UNITS.map((u) => (
                      <SelectItem key={u} value={u}>
                        {u}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="pf-stock">Stock quantity</Label>
            <Input
              id="pf-stock"
              type="number"
              step="1"
              min="0"
              inputMode="numeric"
              aria-invalid={!!errors.stock}
              {...register("stock")}
            />
            {fieldError(errors.stock?.message)}
          </div>

          <div className="rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
            New and edited products are submitted for admin approval before they
            can be ordered.
          </div>

          <div className="flex flex-col gap-2">
            <Button type="submit" variant="brand" disabled={isPending || uploading}>
              {isPending && <Loader2 className="animate-spin" aria-hidden />}
              {isEdit ? "Save changes" : "Submit for approval"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={() => router.push("/dashboard/products")}
              disabled={isPending}
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
