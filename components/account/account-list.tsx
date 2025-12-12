"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AccountForm } from "./account-form";
import { deleteAccount, type Account } from "@/app/actions/accounts";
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

interface AccountListProps {
  accounts: Account[];
  households: { id: string; name: string }[];
}

export function AccountList({ accounts, households }: AccountListProps) {
  const router = useRouter();
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletingAccount, setDeletingAccount] = useState<Account | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const getHouseholdName = (householdId: string) => {
    return households.find((h) => h.id === householdId)?.name || "Unknown";
  };

  const filteredAccounts = accounts.filter((acc) => {
    if (typeFilter === "all") return true;
    return acc.type === typeFilter;
  });

  const groupedAccounts = filteredAccounts.reduce((acc, account) => {
    if (!acc[account.household_id]) {
      acc[account.household_id] = [];
    }
    acc[account.household_id].push(account);
    return acc;
  }, {} as Record<string, Account[]>);

  const accountTypes = Array.from(new Set(accounts.map((a) => a.type)));

  const handleDelete = async () => {
    if (!deletingAccount) return;

    setIsDeleting(true);
    setDeleteError(null);

    const result = await deleteAccount(
      deletingAccount.id,
      deletingAccount.household_id
    );

    if (result.error) {
      setDeleteError(result.error);
      setIsDeleting(false);
      return;
    }

    setIsDeleting(false);
    setShowDeleteDialog(false);
    setDeletingAccount(null);
    router.refresh();
  };

  if (accounts.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg font-medium">No accounts found</p>
        <p className="text-sm mt-2">
          Create your first account to start tracking your finances.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-center gap-4 mb-4">
        <div className="flex gap-2 flex-wrap">
          <Button
            variant={typeFilter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setTypeFilter("all")}
          >
            All
          </Button>
          {accountTypes.map((type) => (
            <Button
              key={type}
              variant={typeFilter === type ? "default" : "outline"}
              size="sm"
              onClick={() => setTypeFilter(type)}
            >
              {type.charAt(0).toUpperCase() + type.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      <div className="space-y-6">
        {Object.entries(groupedAccounts).map(([householdId, accs]) => (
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
                  {accs.map((account) => (
                    <tr key={account.id} className="border-b">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {account.icon && (
                            <span className="text-lg">{account.icon}</span>
                          )}
                          {account.color && (
                            <div
                              className="w-4 h-4 rounded-full"
                              style={{ backgroundColor: account.color }}
                            />
                          )}
                          <span className="font-medium">{account.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex items-center rounded-full px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                          {account.type}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {account.description || "-"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingAccount(account)}
                            className="h-8 w-8 p-0"
                            aria-label="Edit account"
                          >
                            <Pencil className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setDeletingAccount(account);
                              setShowDeleteDialog(true);
                            }}
                            className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950"
                            aria-label="Delete account"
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

      {editingAccount && (
        <AccountForm
          householdId={editingAccount.household_id}
          account={editingAccount}
          open={!!editingAccount}
          onOpenChange={(open) => {
            if (!open) setEditingAccount(null);
          }}
        />
      )}

      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Account</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{deletingAccount?.name}"? This
              action cannot be undone. Accounts that are used in entries cannot
              be deleted.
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
                setDeletingAccount(null);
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
