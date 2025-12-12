import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";

async function HouseholdsData() {
  const supabase = await createClient();
  const { data: households } = await supabase.from("households").select();

  return <pre>{JSON.stringify(households, null, 2)}</pre>;
}

export default function Households() {
  return (
    <Suspense fallback={<div>Loading households...</div>}>
      <HouseholdsData />
    </Suspense>
  );
}
