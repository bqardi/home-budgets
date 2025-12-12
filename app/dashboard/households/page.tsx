import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import { HouseholdsList } from "./households-list";
import { CreateHouseholdModal } from "./create-household-modal";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

async function HouseholdsData() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: households, error } = await supabase
    .from("households")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return (
      <div className="text-red-500">
        Error loading households: {error.message}
      </div>
    );
  }

  return (
    <HouseholdsList households={households || []} currentUserId={user?.id} />
  );
}

export default function HouseholdsPage() {
  return (
    <div className="flex-1 w-full flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Households</h1>
          <p className="text-muted-foreground mt-1">
            Manage your households and their members
          </p>
        </div>
        <CreateHouseholdModal />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Households</CardTitle>
          <CardDescription>All households you have access to</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div>Loading households...</div>}>
            <HouseholdsData />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
