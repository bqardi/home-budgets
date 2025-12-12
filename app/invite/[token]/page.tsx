import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";

async function InviteData({ token }: { token: string }) {
  const supabase = await createClient();
  const { data: invite } = await supabase
    .from("invites")
    .select()
    .eq("token", token)
    .single();

  return <pre>{JSON.stringify(invite, null, 2)}</pre>;
}

export default async function InvitePage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  
  return (
    <Suspense fallback={<div>Loading invite...</div>}>
      <InviteData token={token} />
    </Suspense>
  );
}

