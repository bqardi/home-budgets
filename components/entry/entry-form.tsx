"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { createEntry, updateEntry, type Entry } from "@/app/actions/entries";
import { useRouter } from "next/navigation";
import { CategoryForm } from "@/components/category/category-form";
import { AccountForm } from "@/components/account/account-form";
import type { Category } from "@/app/actions/categories";
import type { Account } from "@/app/actions/accounts";

interface EntryFormProps {
  householdId: string;
  entry?: Entry | null;
  categories: Category[];
  accounts: Account[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCategoriesChange?: (categories: Category[]) => void;
  onAccountsChange?: (accounts: Account[]) => void;
}

export function EntryForm({
  householdId,
  entry,
  categories,
  accounts,
  open,
  onOpenChange,
  onCategoriesChange,
  onAccountsChange,
}: EntryFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [localCategories, setLocalCategories] =
    useState<Category[]>(categories);
  const [localAccounts, setLocalAccounts] = useState<Account[]>(accounts);
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [showAccountForm, setShowAccountForm] = useState(false);

  useEffect(() => {
    setLocalCategories(categories);
  }, [categories]);

  useEffect(() => {
    setLocalAccounts(accounts);
  }, [accounts]);

  const [formData, setFormData] = useState({
    type: "expense" as "income" | "expense",
    entry_date: new Date().toISOString().split("T")[0],
    amount: "",
    category_id: "",
    account_id: "",
    memo: "",
  });

  useEffect(() => {
    if (entry) {
      setFormData({
        type: entry.type as "income" | "expense",
        entry_date: entry.entry_date.split("T")[0],
        amount: entry.amount.toString(),
        category_id: entry.category_id,
        account_id: entry.account_id,
        memo: entry.memo || "",
      });
    } else {
      setFormData({
        type: "expense",
        entry_date: new Date().toISOString().split("T")[0],
        amount: "",
        category_id: "",
        account_id: "",
        memo: "",
      });
    }
    setError(null);
  }, [entry, open]);

  const filteredCategories = localCategories.filter(
    (cat) => cat.type === formData.type
  );

  const handleCategoryCreated = (newCategory: Category) => {
    const updated = [...localCategories, newCategory];
    setLocalCategories(updated);
    setFormData({ ...formData, category_id: newCategory.id });
    if (onCategoriesChange) {
      onCategoriesChange(updated);
    }
    router.refresh();
  };

  const handleAccountCreated = (newAccount: Account) => {
    const updated = [...localAccounts, newAccount];
    setLocalAccounts(updated);
    setFormData({ ...formData, account_id: newAccount.id });
    if (onAccountsChange) {
      onAccountsChange(updated);
    }
    router.refresh();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const data = new FormData();
    data.append("household_id", householdId);
    data.append("type", formData.type);
    data.append("entry_date", formData.entry_date);
    data.append("amount", formData.amount);
    data.append("category_id", formData.category_id);
    data.append("account_id", formData.account_id);
    data.append("memo", formData.memo);

    if (entry) {
      data.append("id", entry.id);
      const result = await updateEntry(data);
      if (result.error) {
        setError(result.error);
        setIsSubmitting(false);
        return;
      }
    } else {
      const result = await createEntry(data);
      if (result.error) {
        setError(result.error);
        setIsSubmitting(false);
        return;
      }
    }

    setIsSubmitting(false);
    onOpenChange(false);
    router.refresh();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{entry ? "Edit Entry" : "Add Entry"}</DialogTitle>
          <DialogDescription>
            {entry
              ? "Update the entry details below."
              : "Add a new income or expense entry."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="type">Type</Label>
              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="type"
                    value="income"
                    checked={formData.type === "income"}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        type: e.target.value as "income" | "expense",
                        category_id: "", // Reset category when type changes
                      })
                    }
                    className="h-4 w-4"
                  />
                  <span>Income</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="type"
                    value="expense"
                    checked={formData.type === "expense"}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        type: e.target.value as "income" | "expense",
                        category_id: "", // Reset category when type changes
                      })
                    }
                    className="h-4 w-4"
                  />
                  <span>Expense</span>
                </label>
              </div>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="entry_date">Date</Label>
              <Input
                id="entry_date"
                type="date"
                value={formData.entry_date}
                onChange={(e) =>
                  setFormData({ ...formData, entry_date: e.target.value })
                }
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="amount">Amount</Label>
              <Input
                id="amount"
                type="number"
                step="0.01"
                min="0.01"
                value={formData.amount}
                onChange={(e) =>
                  setFormData({ ...formData, amount: e.target.value })
                }
                placeholder="0.00"
                required
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="category_id">Category</Label>
              <p className="text-sm text-muted-foreground">
                Categorize this transaction (e.g., Groceries, Salary, Rent)
              </p>
              <select
                id="category_id"
                value={formData.category_id}
                onChange={(e) => {
                  if (e.target.value === "__create_new__") {
                    setShowCategoryForm(true);
                    // Reset select to previous value
                    setTimeout(() => {
                      const select = document.getElementById(
                        "category_id"
                      ) as HTMLSelectElement;
                      if (select) select.value = formData.category_id;
                    }, 0);
                  } else {
                    setFormData({ ...formData, category_id: e.target.value });
                  }
                }}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                required
              >
                <option value="">Select a category</option>
                {filteredCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
                <option value="__create_new__" className="font-semibold">
                  + Create new category...
                </option>
              </select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="account_id">Account</Label>
              <p className="text-sm text-muted-foreground">
                Select the account this transaction affects (e.g., Checking,
                Credit Card)
              </p>
              <select
                id="account_id"
                value={formData.account_id}
                onChange={(e) => {
                  if (e.target.value === "__create_new__") {
                    setShowAccountForm(true);
                    // Reset select to previous value
                    setTimeout(() => {
                      const select = document.getElementById(
                        "account_id"
                      ) as HTMLSelectElement;
                      if (select) select.value = formData.account_id;
                    }, 0);
                  } else {
                    setFormData({ ...formData, account_id: e.target.value });
                  }
                }}
                className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                required
              >
                <option value="">Select an account</option>
                {localAccounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
                <option value="__create_new__" className="font-semibold">
                  + Create new account...
                </option>
              </select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="memo">Memo / Description</Label>
              <textarea
                id="memo"
                value={formData.memo}
                onChange={(e) =>
                  setFormData({ ...formData, memo: e.target.value })
                }
                className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                placeholder="Optional description..."
              />
            </div>

            {error && (
              <div className="text-sm text-red-500 bg-red-50 dark:bg-red-950 p-2 rounded">
                {error}
              </div>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : entry ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>

      <CategoryForm
        householdId={householdId}
        category={null}
        open={showCategoryForm}
        onOpenChange={setShowCategoryForm}
        onSuccess={handleCategoryCreated}
      />

      <AccountForm
        householdId={householdId}
        account={null}
        open={showAccountForm}
        onOpenChange={setShowAccountForm}
        onSuccess={handleAccountCreated}
      />
    </Dialog>
  );
}
