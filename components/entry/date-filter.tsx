"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";

type ViewMode = "month" | "year";

export function DateFilter({ householdId }: { householdId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [viewMode, setViewMode] = useState<ViewMode>(
    (searchParams.get("view") as ViewMode) || "month"
  );
  const [currentDate, setCurrentDate] = useState(() => {
    const month = searchParams.get("month");
    const year = searchParams.get("year");
    if (month && year) {
      return new Date(parseInt(year), parseInt(month) - 1, 1);
    }
    return new Date();
  });

  useEffect(() => {
    const month = currentDate.getMonth() + 1;
    const year = currentDate.getFullYear();
    const currentMonthParam = searchParams.get("month");
    const currentYearParam = searchParams.get("year");
    const currentViewParam = searchParams.get("view");
    const paramsChanged =
      currentMonthParam !== month.toString() ||
      currentYearParam !== year.toString() ||
      currentViewParam !== viewMode;

    // Only push if params actually changed to prevent infinite loop
    if (paramsChanged) {
      const params = new URLSearchParams(searchParams.toString());
      params.set("month", month.toString());
      params.set("year", year.toString());
      params.set("view", viewMode);
      router.push(`/dashboard/households/${householdId}?${params.toString()}`, {
        scroll: false,
      });
    }
  }, [currentDate, viewMode, householdId, router]);

  const goToPrevious = () => {
    if (viewMode === "month") {
      setCurrentDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1)
      );
    } else {
      setCurrentDate(
        new Date(currentDate.getFullYear() - 1, currentDate.getMonth(), 1)
      );
    }
  };

  const goToNext = () => {
    if (viewMode === "month") {
      setCurrentDate(
        new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1)
      );
    } else {
      setCurrentDate(
        new Date(currentDate.getFullYear() + 1, currentDate.getMonth(), 1)
      );
    }
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const formatDisplay = () => {
    if (viewMode === "month") {
      return currentDate.toLocaleDateString("en-US", {
        month: "long",
        year: "numeric",
      });
    } else {
      return currentDate.getFullYear().toString();
    }
  };

  return (
    <div className="flex items-center gap-4 flex-wrap">
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={goToPrevious}
          aria-label="Previous"
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={goToNext}
          aria-label="Next"
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-semibold min-w-[200px] text-center">
          {formatDisplay()}
        </h2>
        <Button variant="ghost" size="sm" onClick={goToToday}>
          Today
        </Button>
      </div>
      <div className="flex items-center gap-2">
        <Button
          variant={viewMode === "month" ? "default" : "outline"}
          size="sm"
          onClick={() => setViewMode("month")}
        >
          Month
        </Button>
        <Button
          variant={viewMode === "year" ? "default" : "outline"}
          size="sm"
          onClick={() => setViewMode("year")}
        >
          Year
        </Button>
      </div>
    </div>
  );
}
