import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";

async function HouseholdSettingsData() {
  const supabase = await createClient();
  const { data: household } = await supabase
    .from("households")
    .select()
    .single();

  return <pre>{JSON.stringify(household, null, 2)}</pre>;
}

export default function HouseholdSettings() {
  return (
    <Suspense fallback={<div>Loading household settings...</div>}>
      <HouseholdSettingsData />
    </Suspense>
  );
}
