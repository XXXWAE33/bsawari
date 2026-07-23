"use client";

import { Check, Loader2, Pencil, Plus, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  createCategoryAction,
  deleteCategoryAction,
  renameCategoryAction,
} from "@/lib/actions/admin";

type Category = { id: string; name: string; slug: string; productCount: number };

export function CategoryManager({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const refresh = () => router.refresh();

  const add = () => {
    if (newName.trim().length < 2) return;
    startTransition(async () => {
      const result = await createCategoryAction({ name: newName });
      if (result.ok) {
        toast.success("Category added");
        setNewName("");
        refresh();
      } else toast.error(result.error);
    });
  };

  const rename = (id: string) => {
    startTransition(async () => {
      const result = await renameCategoryAction(id, { name: editName });
      if (result.ok) {
        toast.success("Category renamed");
        setEditing(null);
        refresh();
      } else toast.error(result.error);
    });
  };

  const remove = (id: string) => {
    startTransition(async () => {
      const result = await deleteCategoryAction(id);
      if (result.ok) {
        toast.success("Category deleted");
        refresh();
      } else toast.error(result.error);
    });
  };

  return (
    <div className="space-y-5">
      <Card>
        <CardContent className="flex gap-2 pt-6">
          <Input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="New category name"
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
          />
          <Button variant="brand" onClick={add} disabled={isPending || newName.trim().length < 2}>
            <Plus /> Add
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-2">
        {categories.map((c) => (
          <Card key={c.id}>
            <CardContent className="flex items-center gap-3 p-3">
              {editing === c.id ? (
                <>
                  <Input
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="flex-1"
                    autoFocus
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        rename(c.id);
                      }
                      if (e.key === "Escape") setEditing(null);
                    }}
                  />
                  <Button size="icon-sm" variant="ghost" onClick={() => rename(c.id)} disabled={isPending} aria-label="Save">
                    <Check className="text-brand" />
                  </Button>
                  <Button size="icon-sm" variant="ghost" onClick={() => setEditing(null)} aria-label="Cancel">
                    <X />
                  </Button>
                </>
              ) : (
                <>
                  <div className="flex-1">
                    <p className="font-medium">{c.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {c.productCount} product{c.productCount === 1 ? "" : "s"}
                    </p>
                  </div>
                  <Button
                    size="icon-sm"
                    variant="ghost"
                    onClick={() => {
                      setEditing(c.id);
                      setEditName(c.name);
                    }}
                    aria-label={`Rename ${c.name}`}
                  >
                    <Pencil />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        size="icon-sm"
                        variant="ghost"
                        className="text-destructive hover:text-destructive"
                        aria-label={`Delete ${c.name}`}
                      >
                        <Trash2 />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete “{c.name}”?</AlertDialogTitle>
                        <AlertDialogDescription>
                          {c.productCount > 0
                            ? `${c.productCount} product(s) will become uncategorised. They won't be deleted.`
                            : "This category has no products."}
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <Button
                          variant="destructive"
                          onClick={() => remove(c.id)}
                          disabled={isPending}
                          className="bg-destructive text-white hover:bg-destructive/90"
                        >
                          {isPending && <Loader2 className="animate-spin" aria-hidden />}
                          Delete
                        </Button>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
