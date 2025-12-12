"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateHousehold } from "@/app/actions/households";
import { X } from "lucide-react";

interface Household {
  id: string;
  name: string;
  created_by: string;
  created_at: string;
}

interface EditHouseholdFormProps {
  household: Household;
  onCancel: () => void;
  onSuccess: () => void;
}

export function EditHouseholdForm({
  household,
  onCancel,
  onSuccess,
}: EditHouseholdFormProps) {
  const [name, setName] = useState(household.name);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("id", household.id);
    formData.append("name", name);

    const result = await updateHousehold(formData);

    if (result.error) {
      setError(result.error);
      setIsLoading(false);
    } else {
      onSuccess();
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex-1 space-y-4">
      <div className="grid gap-2">
        <Label htmlFor={`edit-name-${household.id}`}>Household Name</Label>
        <div className="flex gap-2">
          <Input
            id={`edit-name-${household.id}`}
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={onCancel}
            disabled={isLoading}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={isLoading} size="sm">
          {isLoading ? "Saving..." : "Save"}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={isLoading}
          size="sm"
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

