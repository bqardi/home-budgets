"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

export interface Entry {
  id: string;
  household_id: string;
  account_id: string;
  category_id: string;
  user_id: string;
  type: "income" | "expense" | "transfer";
  amount: number;
  memo: string | null;
  entry_date: string;
  created_at: string;
  updated_at: string;
  transfer_account_id?: string | null;
  receipt_url?: string | null;
}

export interface EntryWithRelations extends Entry {
  category?: { id: string; name: string; type: string };
  account?: { id: string; name: string; type: string };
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

  // Check if user has access to this household
  // For now, we'll check if the household exists and user is the creator
  // Later this can be enhanced with profiles/roles table
  const { data: household, error } = await supabase
    .from("households")
    .select("created_by")
    .eq("id", householdId)
    .single();

  if (error || !household) {
    return { hasAccess: false, error: "Household not found" };
  }

  // For MVP, allow if user created the household
  // TODO: Enhance with profiles table check for multi-user households
  if (household.created_by !== user.id) {
    return { hasAccess: false, error: "Access denied" };
  }

  return { hasAccess: true };
}

export async function createEntry(formData: FormData) {
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Unauthorized" };
  }

  const householdId = formData.get("household_id") as string;
  const type = formData.get("type") as "income" | "expense";
  const amount = parseFloat(formData.get("amount") as string);
  const entryDate = formData.get("entry_date") as string;
  const categoryId = formData.get("category_id") as string;
  const accountId = formData.get("account_id") as string;
  const memo = formData.get("memo") as string;

  // Validation
  if (
    !householdId ||
    !type ||
    !amount ||
    !entryDate ||
    !categoryId ||
    !accountId
  ) {
    return { error: "Missing required fields" };
  }

  if (amount <= 0) {
    return { error: "Amount must be greater than 0" };
  }

  // Verify household access
  const access = await verifyHouseholdAccess(supabase, householdId);
  if (!access.hasAccess) {
    return { error: access.error || "Access denied" };
  }

  const { data, error } = await supabase
    .from("entries")
    .insert({
      household_id: householdId,
      user_id: user.id,
      type,
      amount,
      entry_date: entryDate,
      category_id: categoryId,
      account_id: accountId,
      memo: memo || null,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/dashboard/households/${householdId}`);
  return { data, error: null };
}

export async function updateEntry(formData: FormData) {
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
  const type = formData.get("type") as "income" | "expense";
  const amount = parseFloat(formData.get("amount") as string);
  const entryDate = formData.get("entry_date") as string;
  const categoryId = formData.get("category_id") as string;
  const accountId = formData.get("account_id") as string;
  const memo = formData.get("memo") as string;

  if (
    !id ||
    !householdId ||
    !type ||
    !amount ||
    !entryDate ||
    !categoryId ||
    !accountId
  ) {
    return { error: "Missing required fields" };
  }

  if (amount <= 0) {
    return { error: "Amount must be greater than 0" };
  }

  // Verify household access
  const access = await verifyHouseholdAccess(supabase, householdId);
  if (!access.hasAccess) {
    return { error: access.error || "Access denied" };
  }

  // Verify entry belongs to household
  const { data: existingEntry, error: fetchError } = await supabase
    .from("entries")
    .select("household_id")
    .eq("id", id)
    .single();

  if (
    fetchError ||
    !existingEntry ||
    existingEntry.household_id !== householdId
  ) {
    return { error: "Entry not found or access denied" };
  }

  const { data, error } = await supabase
    .from("entries")
    .update({
      type,
      amount,
      entry_date: entryDate,
      category_id: categoryId,
      account_id: accountId,
      memo: memo || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/dashboard/households/${householdId}`);
  return { data, error: null };
}

export async function deleteEntry(id: string, householdId: string) {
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

  // Verify entry belongs to household
  const { data: existingEntry, error: fetchError } = await supabase
    .from("entries")
    .select("household_id")
    .eq("id", id)
    .single();

  if (
    fetchError ||
    !existingEntry ||
    existingEntry.household_id !== householdId
  ) {
    return { error: "Entry not found or access denied" };
  }

  const { error } = await supabase.from("entries").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath(`/dashboard/households/${householdId}`);
  return { error: null };
}

export async function getEntries(
  householdId: string,
  startDate?: string,
  endDate?: string
) {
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

  let query = supabase
    .from("entries")
    .select(
      `
      *,
      category:categories(id, name, type),
      account:accounts(id, name, type)
    `
    )
    .eq("household_id", householdId)
    .order("entry_date", { ascending: false })
    .order("created_at", { ascending: false });

  if (startDate) {
    query = query.gte("entry_date", startDate);
  }

  if (endDate) {
    query = query.lte("entry_date", endDate);
  }

  const { data, error } = await query;

  if (error) {
    return { data: null, error: error.message };
  }

  return { data, error: null };
}
