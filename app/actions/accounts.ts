"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface Account {
  id: string;
  household_id: string;
  name: string;
  type: string;
  description?: string | null;
  color?: string | null;
  icon?: string | null;
  created_at: string;
  updated_at: string;
}

async function verifyHouseholdAccess(
  supabase: Awaited<ReturnType<typeof createClient>>,
  householdId: string
): Promise<{ hasAccess: boolean; error?: string }> {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { hasAccess: false, error: "Unauthorized" };
  }

  const { data: household, error } = await supabase
    .from("households")
    .select("created_by")
    .eq("id", householdId)
    .single();

  if (error || !household) {
    return { hasAccess: false, error: "Household not found" };
  }

  if (household.created_by !== user.id) {
    return { hasAccess: false, error: "Access denied" };
  }

  return { hasAccess: true };
}

export async function createAccount(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Unauthorized" };
  }

  const householdId = formData.get("household_id") as string;
  const name = formData.get("name") as string;
  const type = formData.get("type") as string;
  const description = formData.get("description") as string;
  const color = formData.get("color") as string;
  const icon = formData.get("icon") as string;

  if (!householdId || !name || !type) {
    return { error: "Missing required fields" };
  }

  // Verify household access
  const access = await verifyHouseholdAccess(supabase, householdId);
  if (!access.hasAccess) {
    return { error: access.error || "Access denied" };
  }

  const { data, error } = await supabase
    .from("accounts")
    .insert({
      household_id: householdId,
      name: name.trim(),
      type,
      description: description?.trim() || null,
      color: color?.trim() || null,
      icon: icon?.trim() || null,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/dashboard/households/${householdId}`);
  revalidatePath("/dashboard/accounts");
  return { data, error: null };
}

export async function updateAccount(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Unauthorized" };
  }

  const id = formData.get("id") as string;
  const householdId = formData.get("household_id") as string;
  const name = formData.get("name") as string;
  const type = formData.get("type") as string;
  const description = formData.get("description") as string;
  const color = formData.get("color") as string;
  const icon = formData.get("icon") as string;

  if (!id || !householdId || !name || !type) {
    return { error: "Missing required fields" };
  }

  // Verify household access
  const access = await verifyHouseholdAccess(supabase, householdId);
  if (!access.hasAccess) {
    return { error: access.error || "Access denied" };
  }

  // Verify account belongs to household
  const { data: existingAccount, error: fetchError } = await supabase
    .from("accounts")
    .select("household_id")
    .eq("id", id)
    .single();

  if (
    fetchError ||
    !existingAccount ||
    existingAccount.household_id !== householdId
  ) {
    return { error: "Account not found or access denied" };
  }

  const { data, error } = await supabase
    .from("accounts")
    .update({
      name: name.trim(),
      type,
      description: description?.trim() || null,
      color: color?.trim() || null,
      icon: icon?.trim() || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/dashboard/households/${householdId}`);
  revalidatePath("/dashboard/accounts");
  return { data, error: null };
}

export async function deleteAccount(id: string, householdId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Unauthorized" };
  }

  if (!id || !householdId) {
    return { error: "Missing required fields" };
  }

  // Verify household access
  const access = await verifyHouseholdAccess(supabase, householdId);
  if (!access.hasAccess) {
    return { error: access.error || "Access denied" };
  }

  // Verify account belongs to household
  const { data: existingAccount, error: fetchError } = await supabase
    .from("accounts")
    .select("household_id")
    .eq("id", id)
    .single();

  if (
    fetchError ||
    !existingAccount ||
    existingAccount.household_id !== householdId
  ) {
    return { error: "Account not found or access denied" };
  }

  // Check if account is used in any entries
  const { data: entries, error: entriesError } = await supabase
    .from("entries")
    .select("id")
    .eq("account_id", id)
    .limit(1);

  if (entriesError) {
    return { error: "Error checking account usage" };
  }

  if (entries && entries.length > 0) {
    return {
      error:
        "Cannot delete account that is used in entries. Please update or delete those entries first.",
    };
  }

  const { error } = await supabase.from("accounts").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/dashboard/households/${householdId}`);
  revalidatePath("/dashboard/accounts");
  return { error: null };
}

export async function getAccounts(householdId: string) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { data: null, error: "Unauthorized" };
  }

  // Verify household access
  const access = await verifyHouseholdAccess(supabase, householdId);
  if (!access.hasAccess) {
    return { data: null, error: access.error || "Access denied" };
  }

  const { data, error } = await supabase
    .from("accounts")
    .select("*")
    .eq("household_id", householdId)
    .order("name");

  if (error) {
    return { data: null, error: error.message };
  }

  return { data, error: null };
}
