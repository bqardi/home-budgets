import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";

async function RecurringData() {
  const supabase = await createClient();
  const { data: recurring } = await supabase
    .from("recurring_expenses")
    .select();

  return <pre>{JSON.stringify(recurring, null, 2)}</pre>;
}

export default function Recurring() {
  return (
    <Suspense fallback={<div>Loading recurring expenses...</div>}>
      <RecurringData />
    </Suspense>
  );
}
