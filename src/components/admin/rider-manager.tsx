"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { createRiderAction, setRiderActiveAction } from "@/lib/actions/admin";
import {
  createRiderSchema,
  type CreateRiderInput,
} from "@/lib/validations/order";

export function AddRiderDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors },
  } = useForm<CreateRiderInput>({
    resolver: zodResolver(createRiderSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      vehicleType: "MOTORCYCLE",
    },
  });

  const onSubmit = handleSubmit((values) => {
    startTransition(async () => {
      const result = await createRiderAction(values);
      if (result.ok) {
        toast.success("Rider added", {
          description: "Share the temporary password with them.",
        });
        reset();
        setOpen(false);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  });

  const fieldError = (m?: string) =>
    m ? <p className="text-sm text-destructive">{m}</p> : null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="brand">
          <Plus /> Add rider
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add a rider</DialogTitle>
          <DialogDescription>
            Creates a rider login. They sign in with this email and the
            temporary password.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div className="space-y-2">
            <Label htmlFor="r-name">Name</Label>
            <Input id="r-name" {...register("name")} />
            {fieldError(errors.name?.message)}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="r-email">Email</Label>
              <Input id="r-email" type="email" {...register("email")} />
              {fieldError(errors.email?.message)}
            </div>
            <div className="space-y-2">
              <Label htmlFor="r-phone">Phone (+977)</Label>
              <Input id="r-phone" type="tel" placeholder="98XXXXXXXX" {...register("phone")} />
              {fieldError(errors.phone?.message)}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="r-password">Temporary password</Label>
              <Input id="r-password" type="text" {...register("password")} />
              {fieldError(errors.password?.message)}
            </div>
            <div className="space-y-2">
              <Label htmlFor="r-vehicle">Vehicle</Label>
              <Controller
                control={control}
                name="vehicleType"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger id="r-vehicle" className="w-full">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MOTORCYCLE">Motorcycle</SelectItem>
                      <SelectItem value="BICYCLE">Bicycle</SelectItem>
                      <SelectItem value="VAN">Van</SelectItem>
                      <SelectItem value="TRUCK">Truck</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>
          <DialogFooter>
            <Button type="submit" variant="brand" disabled={isPending}>
              {isPending && <Loader2 className="animate-spin" aria-hidden />}
              Add rider
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function RiderActiveToggle({
  riderId,
  isActive,
}: {
  riderId: string;
  isActive: boolean;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const toggle = (next: boolean) => {
    startTransition(async () => {
      const result = await setRiderActiveAction(riderId, next);
      if (result.ok) {
        toast.success(next ? "Rider set active" : "Rider set offline");
        router.refresh();
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <div className="flex items-center gap-2">
      <Switch
        checked={isActive}
        onCheckedChange={toggle}
        disabled={isPending}
        aria-label="Toggle rider active"
      />
      <span className="text-sm text-muted-foreground">
        {isActive ? "Active" : "Offline"}
      </span>
    </div>
  );
}
