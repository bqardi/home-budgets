"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { CategoryForm } from "./category-form";
import { deleteCategory, type Category } from "@/app/actions/categories";
import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface CategoryListProps {
  categories: Category[];
  households: { id: string; name: string }[];
}

export function CategoryList({ categories, households }: CategoryListProps) {
  const router = useRouter();
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(
    null
  );
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<"all" | "income" | "expense">(
    "all"
  );

  const getHouseholdName = (householdId: string) => {
    return households.find((h) => h.id === householdId)?.name || "Unknown";
  };

  const filteredCategories = categories.filter((cat) => {
    if (typeFilter === "all") return true;
    return cat.type === typeFilter;
  });

  const groupedCategories = filteredCategories.reduce((acc, category) => {
    if (!acc[category.household_id]) {
      acc[category.household_id] = [];
    }
    acc[category.household_id].push(category);
    return acc;
  }, {} as Record<string, Category[]>);

  const handleDelete = async () => {
    if (!deletingCategory) return;

    setIsDeleting(true);
    setDeleteError(null);

    const result = await deleteCategory(
      deletingCategory.id,
      deletingCategory.household_id
    );

    if (result.error) {
      setDeleteError(result.error);
      setIsDeleting(false);
      return;
    }

    setIsDeleting(false);
    setShowDeleteDialog(false);
    setDeletingCategory(null);
    router.refresh();
  };

  if (categories.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg font-medium">No categories found</p>
        <p className="text-sm mt-2">
          Create your first category to start organizing your entries.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-4 mb-4">
        <div className="flex gap-2">
          <Button
            variant={typeFilter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setTypeFilter("all")}
          >
            All
          </Button>
          <Button
            variant={typeFilter === "income" ? "default" : "outline"}
            size="sm"
            onClick={() => setTypeFilter("income")}
          >
            Income
          </Button>
          <Button
            variant={typeFilter === "expense" ? "default" : "outline"}
            size="sm"
            onClick={() => setTypeFilter("expense")}
          >
            Expense
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {Object.entries(groupedCategories).map(([householdId, cats]) => (
          <div key={householdId} className="space-y-2">
            <h3 className="text-lg font-semibold">
              {getHouseholdName(householdId)}
            </h3>
            <div className="rounded-md border">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                      Name
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                      Type
                    </th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                      Description
                    </th>
                    <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {cats.map((category) => (
                    <tr key={category.id} className="border-b">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {category.icon && (
                            <span className="text-lg">{category.icon}</span>
                          )}
                          {category.color && (
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: category.color }}
                            />
                          )}
                          <span className="font-medium">{category.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center rounded-full px-2 py-1 text-xs font-medium ${
                            category.type === "income"
                              ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                              : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                          }`}
                        >
                          {category.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {category.description || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingCategory(category)}
                            className="h-8 w-8 p-0"
                            aria-label="Edit category"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setDeletingCategory(category);
                              setShowDeleteDialog(true);
                            }}
                            className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                            aria-label="Delete category"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>

      {editingCategory && (
        <CategoryForm
          householdId={editingCategory.household_id}
          category={editingCategory}
          open={!!editingCategory}
          onOpenChange={(open) => {
            if (!open) setEditingCategory(null);
          }}
        />
      )}

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Category</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deletingCategory?.name}"? This
              action cannot be undone. Categories that are used in entries
              cannot be deleted.
            </DialogDescription>
          </DialogHeader>
          {deleteError && (
            <div className="text-sm text-red-500 bg-red-50 dark:bg-red-950 p-2 rounded">
              {deleteError}
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowDeleteDialog(false);
                setDeletingCategory(null);
                setDeleteError(null);
              }}
              disabled={isDeleting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
