import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function countMonthlyVisits() {
  const supabase = getSupabaseAdmin();
  if (!supabase) return 0;

  const since = new Date();
  since.setDate(since.getDate() - 30);

  const { data, error } = await supabase
    .from("site_visits")
    .select("count")
    .gte("date", since.toISOString().slice(0, 10));

  if (error) return 0;
  return (data ?? []).reduce((sum, row) => sum + (row.count ?? 0), 0);
}
