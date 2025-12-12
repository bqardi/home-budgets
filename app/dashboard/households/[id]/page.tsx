import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

async function HouseholdBudget({ householdId }: { householdId: string }) {
  const supabase = await createClient();
  
  const { data: household, error } = await supabase
    .from("households")
    .select("*")
    .eq("id", householdId)
    .single();

  if (error || !household) {
    return (
      <div className="text-red-500">
        Error loading household: {error?.message || "Household not found"}
      </div>
    );
  }

  return (
    <div className="flex-1 w-full flex flex-col gap-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" asChild>
          <Link href="/dashboard/households">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">{household.name}</h1>
          <p className="text-muted-foreground mt-1">
            Budget management and tracking
          </p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Income</CardTitle>
            <CardDescription>Total income this month</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">$0.00</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expenses</CardTitle>
            <CardDescription>Total expenses this month</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-600">$0.00</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Net</CardTitle>
            <CardDescription>Income minus expenses</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">$0.00</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Budget Overview</CardTitle>
          <CardDescription>
            This is a placeholder page. Full budget management features coming soon.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <p className="text-muted-foreground">
              This page will include:
            </p>
            <ul className="list-disc list-inside space-y-2 text-muted-foreground">
              <li>Income and expense entries</li>
              <li>Category breakdowns</li>
              <li>Account balances</li>
              <li>Savings goals progress</li>
              <li>Monthly reports and analytics</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default async function HouseholdBudgetPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  
  return (
    <Suspense fallback={<div>Loading budget...</div>}>
      <HouseholdBudget householdId={id} />
    </Suspense>
  );
}

