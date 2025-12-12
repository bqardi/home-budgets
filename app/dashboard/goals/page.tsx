import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";

async function GoalsData() {
  const supabase = await createClient();
  const { data: goals } = await supabase.from("savings_goals").select();

  return <pre>{JSON.stringify(goals, null, 2)}</pre>;
}

export default function Goals() {
  return (
    <Suspense fallback={<div>Loading goals...</div>}>
      <GoalsData />
    </Suspense>
  );
}

