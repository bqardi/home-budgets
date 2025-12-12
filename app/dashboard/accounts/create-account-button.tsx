"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { AccountForm } from "@/components/account/account-form";

interface CreateAccountButtonProps {
  householdId: string;
}

export function CreateAccountButton({ householdId }: CreateAccountButtonProps) {
  const [showForm, setShowForm] = useState(false);

  return (
    <>
      <Button onClick={() => setShowForm(true)}>
        <Plus className="h-4 w-4 mr-2" />
        Create Account
      </Button>
      <AccountForm
        householdId={householdId}
        account={null}
        open={showForm}
        onOpenChange={setShowForm}
      />
    </>
  );
}
