"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, Home, ArrowRight } from "lucide-react";
import { EditHouseholdForm } from "./edit-household-form";
import { deleteHousehold } from "@/app/actions/households";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Household {
  id: string;
  name: string;
  created_by: string;
  created_at: string;
}

interface HouseholdsListProps {
  households: Household[];
  currentUserId?: string;
}

export function HouseholdsList({
  households,
  currentUserId,
}: HouseholdsListProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const router = useRouter();

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this household?")) {
      return;
    }

    setDeletingId(id);
    const result = await deleteHousehold(id);
    setDeletingId(null);

    if (result.error) {
      alert(`Error: ${result.error}`);
    } else {
      router.refresh();
    }
  };

  if (households.length === 0) {
    return (
      <div className="text-center py-8 text-muted-foreground">
        <Home className="mx-auto h-12 w-12 mb-4 opacity-50" />
        <p>No households yet. Create your first household above.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {households.map((household) => (
        <div
          key={household.id}
          className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
        >
          {editingId === household.id ? (
            <EditHouseholdForm
              household={household}
              onCancel={() => setEditingId(null)}
              onSuccess={() => {
                setEditingId(null);
                router.refresh();
              }}
            />
          ) : (
            <>
              <Link
                href={`/dashboard/households/${household.id}`}
                className="flex-1 hover:underline"
              >
                <div className="flex items-center gap-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-lg">{household.name}</h3>
                    <p className="text-sm text-muted-foreground">
                      Created {new Date(household.created_at).toLocaleDateString()}
                      {household.created_by === currentUserId && (
                        <span className="ml-2 text-xs bg-primary/10 text-primary px-2 py-0.5 rounded">
                          Owner
                        </span>
                      )}
                    </p>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground" />
                </div>
              </Link>
              <div className="flex items-center gap-2 ml-4">
                {household.created_by === currentUserId && (
                  <>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={(e) => {
                        e.preventDefault();
                        setEditingId(household.id);
                      }}
                      disabled={deletingId === household.id}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="icon"
                      onClick={(e) => {
                        e.preventDefault();
                        handleDelete(household.id);
                      }}
                      disabled={deletingId === household.id}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

