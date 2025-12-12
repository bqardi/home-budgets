import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";

async function EntriesData() {
  const supabase = await createClient();
  const { data: entries } = await supabase.from("entries").select();

  return <pre>{JSON.stringify(entries, null, 2)}</pre>;
}

export default function Entries() {
  return (
    <Suspense fallback={<div>Loading entries...</div>}>
      <EntriesData />
    </Suspense>
  );
}

