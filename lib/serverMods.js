import { FIRST_MOD_EMAIL, normalizeEmail } from "@/lib/modConfig";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function getModEmails() {
  const supabase = getSupabaseAdmin();
  if (!supabase) return [FIRST_MOD_EMAIL];

  const { data, error } = await supabase
    .from("mod_emails")
    .select("id,email")
    .order("email", { ascending: true });

  if (error) throw error;

  const emails = data?.map((row) => normalizeEmail(row.email)).filter(Boolean) ?? [];
  return Array.from(new Set([FIRST_MOD_EMAIL, ...emails]));
}

export async function isModEmail(email) {
  const normalized = normalizeEmail(email);
  if (!normalized) return false;
  const mods = await getModEmails();
  return mods.includes(normalized);
}

export async function requireMod(user) {
  if (!user || !(await isModEmail(user.email))) {
    return { ok: false, response: Response.json({ error: "Access denied" }, { status: 403 }) };
  }
  return { ok: true };
}
