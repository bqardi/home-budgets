"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export interface Household {
  id: string;
  name: string;
  created_by: string;
  created_at: string;
}

export async function createHousehold(formData: FormData) {
  const supabase = await createClient();
  
  // Get current user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Unauthorized" };
  }

  const name = formData.get("name") as string;

  if (!name || name.trim().length === 0) {
    return { error: "Household name is required" };
  }

  const { data, error } = await supabase
    .from("households")
    .insert({
      name: name.trim(),
      created_by: user.id,
    })
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/households");
  return { data, error: null };
}

export async function updateHousehold(formData: FormData) {
  const supabase = await createClient();
  
  // Get current user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Unauthorized" };
  }

  const id = formData.get("id") as string;
  const name = formData.get("name") as string;

  if (!id) {
    return { error: "Household ID is required" };
  }

  if (!name || name.trim().length === 0) {
    return { error: "Household name is required" };
  }

  // Check if user has permission to update (owner or admin)
  const { data: household, error: fetchError } = await supabase
    .from("households")
    .select("created_by")
    .eq("id", id)
    .single();

  if (fetchError || !household) {
    return { error: "Household not found" };
  }

  // For now, only allow creator to update (can be enhanced with roles later)
  if (household.created_by !== user.id) {
    return { error: "You don't have permission to update this household" };
  }

  const { data, error } = await supabase
    .from("households")
    .update({
      name: name.trim(),
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/households");
  return { data, error: null };
}

export async function deleteHousehold(id: string) {
  const supabase = await createClient();
  
  // Get current user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { error: "Unauthorized" };
  }

  if (!id) {
    return { error: "Household ID is required" };
  }

  // Check if user has permission to delete (owner or admin)
  const { data: household, error: fetchError } = await supabase
    .from("households")
    .select("created_by")
    .eq("id", id)
    .single();

  if (fetchError || !household) {
    return { error: "Household not found" };
  }

  // For now, only allow creator to delete (can be enhanced with roles later)
  if (household.created_by !== user.id) {
    return { error: "You don't have permission to delete this household" };
  }

  const { error } = await supabase.from("households").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/dashboard/households");
  return { error: null };
}

export async function getHouseholds() {
  const supabase = await createClient();
  
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { data: null, error: "Unauthorized" };
  }

  const { data, error } = await supabase
    .from("households")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  return { data, error: null };
}

