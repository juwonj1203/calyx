import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function POST() {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const today = new Date().toISOString().slice(0, 10);
    await supabase.rpc("increment_site_visit", { visit_date: today });
  }
  return new Response(null, { status: 204 });
}
