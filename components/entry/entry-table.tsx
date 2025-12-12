"use client";

import { useState } from "react";
import { EntryRow } from "./entry-row";
import { EntryForm } from "./entry-form";
import type { EntryWithRelations } from "@/app/actions/entries";

interface Category {
  id: string;
  name: string;
  type: string;
}

interface Account {
  id: string;
  name: string;
  type: string;
}

interface EntryTableProps {
  entries: EntryWithRelations[];
  householdId: string;
  categories: Category[];
  accounts: Account[];
}

export function EntryTable({
  entries,
  householdId,
  categories,
  accounts,
}: EntryTableProps) {
  const [editingEntry, setEditingEntry] =
    useState<EntryWithRelations | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const handleEdit = (entry: EntryWithRelations) => {
    setEditingEntry(entry);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingEntry(null);
  };

  if (entries.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg font-medium">No entries found</p>
        <p className="text-sm mt-2">
          Get started by adding your first income or expense entry.
        </p>
      </div>
    );
  }

  return (
    <>
      <div className="rounded-md border">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                Date
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                Description
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                Account
              </th>
              <th className="px-4 py-3 text-left text-sm font-medium text-muted-foreground">
                Type
              </th>
              <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">
                Amount
              </th>
              <th className="px-4 py-3 text-right text-sm font-medium text-muted-foreground">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {entries.map((entry) => (
              <EntryRow
                key={entry.id}
                entry={entry}
                householdId={householdId}
                onEdit={handleEdit}
              />
            ))}
          </tbody>
        </table>
      </div>

      <EntryForm
        householdId={householdId}
        entry={editingEntry}
        categories={categories}
        accounts={accounts}
        open={isFormOpen}
        onOpenChange={handleFormClose}
      />
    </>
  );
}

