"use client";

import { useState } from "react";
import { EntryActions } from "./entry-actions";
import { ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { EntryWithRelations } from "@/app/actions/entries";

interface EntryRowProps {
  entry: EntryWithRelations;
  householdId: string;
  onEdit: (entry: EntryWithRelations) => void;
}

export function EntryRow({ entry, householdId, onEdit }: EntryRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const isIncome = entry.type === "income";
  const amountColor = isIncome ? "text-green-600" : "text-red-600";

  return (
    <>
      <tr
        className="border-b hover:bg-muted/50 transition-colors cursor-pointer"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <td className="px-4 py-3">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={(e) => {
                e.stopPropagation();
                setIsExpanded(!isExpanded);
              }}
            >
              {isExpanded ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </Button>
            <span className="text-sm font-medium">
              {formatDate(entry.entry_date)}
            </span>
          </div>
        </td>
        <td className="px-4 py-3">
          <div className="flex flex-col">
            <span className="text-sm font-medium">
              {entry.memo || "No description"}
            </span>
            {entry.category && (
              <span className="text-xs text-muted-foreground">
                {entry.category.name}
              </span>
            )}
          </div>
        </td>
        <td className="px-4 py-3">
          {entry.account && (
            <span className="text-sm text-muted-foreground">
              {entry.account.name}
            </span>
          )}
        </td>
        <td className="px-4 py-3">
          <span
            className={cn(
              "inline-flex items-center rounded-full px-2 py-1 text-xs font-medium",
              isIncome
                ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
            )}
          >
            {entry.type.charAt(0).toUpperCase() + entry.type.slice(1)}
          </span>
        </td>
        <td className="px-4 py-3">
          <span className={cn("text-sm font-semibold", amountColor)}>
            {isIncome ? "+" : "-"}
            {formatCurrency(Math.abs(entry.amount))}
          </span>
        </td>
        <td
          className="px-4 py-3"
          onClick={(e) => e.stopPropagation()}
        >
          <EntryActions
            entry={entry}
            householdId={householdId}
            onEdit={() => onEdit(entry)}
          />
        </td>
      </tr>
      {isExpanded && (
        <tr>
          <td colSpan={6} className="px-4 py-4 bg-muted/30">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="font-medium text-muted-foreground">
                  Full Description:
                </span>
                <p className="mt-1">{entry.memo || "No description provided"}</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">
                  Category:
                </span>
                <p className="mt-1">
                  {entry.category?.name || "Uncategorized"}
                </p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Account:</span>
                <p className="mt-1">{entry.account?.name || "Unknown"}</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">Type:</span>
                <p className="mt-1 capitalize">{entry.type}</p>
              </div>
              <div>
                <span className="font-medium text-muted-foreground">
                  Created:
                </span>
                <p className="mt-1">
                  {new Date(entry.created_at).toLocaleString("en-US")}
                </p>
              </div>
              {entry.updated_at !== entry.created_at && (
                <div>
                  <span className="font-medium text-muted-foreground">
                    Updated:
                  </span>
                  <p className="mt-1">
                    {new Date(entry.updated_at).toLocaleString("en-US")}
                  </p>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

