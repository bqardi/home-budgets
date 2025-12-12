import { createClient } from "@/lib/supabase/server";
import { Suspense } from "react";

async function CategoriesData() {
  const supabase = await createClient();
  const { data: categories } = await supabase.from("categories").select();

  return <pre>{JSON.stringify(categories, null, 2)}</pre>;
}

export default function Categories() {
  return (
    <Suspense fallback={<div>Loading categories...</div>}>
      <CategoriesData />
    </Suspense>
  );
}

