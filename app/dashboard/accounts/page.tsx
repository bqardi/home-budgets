import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";

async function AccountsData() {
  const supabase = await createClient();
  const { data: accounts } = await supabase.from("accounts").select();

  return <pre>{JSON.stringify(accounts, null, 2)}</pre>;
}

export default function Accounts() {
  return (
    <Suspense fallback={<div>Loading accounts...</div>}>
      <AccountsData />
    </Suspense>
  );
}

