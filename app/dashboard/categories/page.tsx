import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import { CategoryList } from "@/components/category/category-list";
import { CreateCategoryButton } from "./create-category-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getHouseholds } from "@/app/actions/households";

async function CategoriesData({
  householdIds,
  households,
}: {
  householdIds: string[];
  households: { id: string; name: string }[];
}) {
  const supabase = await createClient();

  if (householdIds.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p className="text-lg font-medium">No households found</p>
        <p className="text-sm mt-2">
          Create a household first to start managing categories.
        </p>
      </div>
    );
  }

  const { data: categories, error } = await supabase
    .from("categories")
    .select("*")
    .in("household_id", householdIds)
    .order("name");

  if (error) {
    return (
      <div className="text-red-500">
        Error loading categories: {error.message}
      </div>
    );
  }

  return <CategoryList categories={categories || []} households={households} />;
}

export default async function CategoriesPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return <div className="text-red-500">Unauthorized</div>;
  }

  // Get all households the user has access to (server-side)
  const householdsResult = await getHouseholds();
  if (householdsResult.error || !householdsResult.data) {
    return (
      <div className="text-red-500">
        Error loading households: {householdsResult.error}
      </div>
    );
  }

  const households = householdsResult.data;
  const householdIds = households.map((h) => h.id);
  const householdList = households.map((h) => ({ id: h.id, name: h.name }));
  const defaultHouseholdId = households.length > 0 ? households[0].id : null;

  return (
    <div className="flex-1 w-full flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Categories</h1>
          <p className="text-muted-foreground mt-1">
            Manage categories to organize your income and expenses
          </p>
        </div>
        {defaultHouseholdId && (
          <CreateCategoryButton householdId={defaultHouseholdId} />
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Categories</CardTitle>
          <CardDescription>
            All categories across your households
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div>Loading categories...</div>}>
            <CategoriesData
              householdIds={householdIds}
              households={householdList}
            />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
