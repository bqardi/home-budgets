"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { CategoryForm } from "@/components/category/category-form";

interface CreateCategoryButtonProps {
  householdId: string;
}

export function CreateCategoryButton({
  householdId,
}: CreateCategoryButtonProps) {
  const [showForm, setShowForm] = useState(false);

  return (
    <>
      <Button onClick={() => setShowForm(true)}>
        <Plus className="h-4 w-4 mr-2" />
        Create Category
      </Button>
      <CategoryForm
        householdId={householdId}
        category={null}
        open={showForm}
        onOpenChange={setShowForm}
      />
    </>
  );
}
