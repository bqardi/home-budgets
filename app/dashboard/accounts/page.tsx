import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import { AccountList } from "@/components/account/account-list";
import { CreateAccountButton } from "./create-account-button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getHouseholds } from "@/app/actions/households";

async function AccountsData({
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
          Create a household first to start managing accounts.
        </p>
      </div>
    );
  }

  const { data: accounts, error } = await supabase
    .from("accounts")
    .select("*")
    .in("household_id", householdIds)
    .order("name");

  if (error) {
    return (
      <div className="text-red-500">
        Error loading accounts: {error.message}
      </div>
    );
  }

  return <AccountList accounts={accounts || []} households={households} />;
}

export default async function AccountsPage() {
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
          <h1 className="text-3xl font-bold">Accounts</h1>
          <p className="text-muted-foreground mt-1">
            Manage accounts to track where your money is stored or spent
          </p>
        </div>
        {defaultHouseholdId && (
          <CreateAccountButton householdId={defaultHouseholdId} />
        )}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Your Accounts</CardTitle>
          <CardDescription>All accounts across your households</CardDescription>
        </CardHeader>
        <CardContent>
          <Suspense fallback={<div>Loading accounts...</div>}>
            <AccountsData
              householdIds={householdIds}
              households={householdList}
            />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
