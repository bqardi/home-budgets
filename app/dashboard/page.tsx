import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

async function UserDetails() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error || !data?.claims) {
    redirect("/auth/login");
  }

  return JSON.stringify(data.claims, null, 2);
}

export default function DashboardPage() {
  return <h2 className="font-bold text-2xl mb-4">Heading level 2</h2>;
}
