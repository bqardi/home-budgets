import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";
import { ArrowLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DateFilter } from "@/components/entry/date-filter";
import { EntryTable } from "@/components/entry/entry-table";
import { EntryForm } from "@/components/entry/entry-form";
import { getEntries } from "@/app/actions/entries";
import { BudgetClient } from "./budget-client";

async function HouseholdBudget({
  householdId,
  searchParams,
}: {
  householdId: string;
  searchParams: Promise<{ month?: string; year?: string; view?: string }>;
}) {
  const supabase = await createClient();
  const params = await searchParams;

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

  // Get date range from search params
  const now = new Date();
  const month = params.month ? parseInt(params.month) : now.getMonth() + 1;
  const year = params.year ? parseInt(params.year) : now.getFullYear();
  const viewMode = params.view || "month";

  let startDate: string;
  let endDate: string;

  if (viewMode === "year") {
    startDate = new Date(year, 0, 1).toISOString().split("T")[0];
    endDate = new Date(year, 11, 31).toISOString().split("T")[0];
  } else {
    startDate = new Date(year, month - 1, 1).toISOString().split("T")[0];
    endDate = new Date(year, month, 0).toISOString().split("T")[0];
  }

  // Fetch entries
  const { data: entries, error: entriesError } = await getEntries(
    householdId,
    startDate,
    endDate,
  );

  // Fetch categories and accounts
  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .eq("household_id", householdId)
    .order("name");

  const { data: accounts } = await supabase
    .from("accounts")
    .select("*")
    .eq("household_id", householdId)
    .order("name");

  // Calculate totals
  const entriesList = entries || [];
  const totalIncome = entriesList
    .filter((e) => e.type === "income")
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const totalExpenses = entriesList
    .filter((e) => e.type === "expense")
    .reduce((sum, e) => sum + Number(e.amount), 0);
  const net = totalIncome - totalExpenses;

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const periodLabel =
    viewMode === "year"
      ? year.toString()
      : new Date(year, month - 1, 1).toLocaleDateString("en-US", {
          month: "long",
          year: "numeric",
        });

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
            <CardDescription>Total income for {periodLabel}</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">
              {formatCurrency(totalIncome)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expenses</CardTitle>
            <CardDescription>
              Total expenses for {periodLabel}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-600">
              {formatCurrency(totalExpenses)}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Net</CardTitle>
            <CardDescription>Income minus expenses</CardDescription>
          </CardHeader>
          <CardContent>
            <p
              className={`text-3xl font-bold ${
                net >= 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              {formatCurrency(net)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Entries</CardTitle>
              <CardDescription>
                Income and expense entries for {periodLabel}
              </CardDescription>
            </div>
            <BudgetClient
              householdId={householdId}
              categories={categories || []}
              accounts={accounts || []}
            />
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <DateFilter householdId={householdId} />
          <EntryTable
            entries={entriesList}
            householdId={householdId}
            categories={categories || []}
            accounts={accounts || []}
          />
        </CardContent>
      </Card>
    </div>
  );
}

async function HouseholdBudgetWrapper({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ month?: string; year?: string; view?: string }>;
}) {
  const { id } = await params;
  return <HouseholdBudget householdId={id} searchParams={searchParams} />;
}

export default async function HouseholdBudgetPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ month?: string; year?: string; view?: string }>;
}) {
  return (
    <Suspense fallback={<div>Loading budget...</div>}>
      <HouseholdBudgetWrapper params={params} searchParams={searchParams} />
    </Suspense>
  );
}

