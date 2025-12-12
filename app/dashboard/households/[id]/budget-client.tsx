"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { EntryForm } from "@/components/entry/entry-form";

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

export function BudgetClient({
  householdId,
  categories,
  accounts,
}: {
  householdId: string;
  categories: Category[];
  accounts: Account[];
}) {
  const [isFormOpen, setIsFormOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsFormOpen(true)}>
        <Plus className="h-4 w-4 mr-2" />
        Add Entry
      </Button>
      <EntryForm
        householdId={householdId}
        entry={null}
        categories={categories}
        accounts={accounts}
        open={isFormOpen}
        onOpenChange={setIsFormOpen}
      />
    </>
  );
}
