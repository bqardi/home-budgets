import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";

async function ReportsData() {
  const supabase = await createClient();
  const { data: reports } = await supabase.from("monthly_reports").select();

  return <pre>{JSON.stringify(reports, null, 2)}</pre>;
}

export default function Reports() {
  return (
    <Suspense fallback={<div>Loading reports...</div>}>
      <ReportsData />
    </Suspense>
  );
}

