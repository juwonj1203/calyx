import { getSupabaseAdmin } from "@/lib/supabase/server";

const store = globalThis.__calyxVerifStore ?? { verifications: [] };
globalThis.__calyxVerifStore = store;

function db() {
  return getSupabaseAdmin();
}

export async function getVerification(userId, kind) {
  const supabase = db();
  if (!supabase) {
    return store.verifications.find((v) => v.user_id === userId && v.kind === kind) ?? null;
  }
  const { data, error } = await supabase
    .from("email_verifications")
    .select("*")
    .eq("user_id", userId)
    .eq("kind", kind)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function isVerified(userId, kind) {
  const v = await getVerification(userId, kind);
  return Boolean(v?.verified_at);
}

export async function upsertVerification(userId, kind, email, code) {
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000).toISOString();
  const supabase = db();

  if (!supabase) {
    const existing = store.verifications.find((v) => v.user_id === userId && v.kind === kind);
    if (existing) {
      existing.email = email;
      existing.code = code;
      existing.expires_at = expiresAt;
      existing.verified_at = null;
      return existing;
    }
    const record = {
      id: crypto.randomUUID(),
      user_id: userId,
      kind,
      email,
      code,
      expires_at: expiresAt,
      verified_at: null,
    };
    store.verifications.push(record);
    return record;
  }

  const { data, error } = await supabase
    .from("email_verifications")
    .upsert(
      { user_id: userId, kind, email, code, expires_at: expiresAt, verified_at: null },
      { onConflict: "user_id,kind" }
    )
    .select("*")
    .single();
  if (error) throw error;
  return data;
}

export async function countVerified(kind) {
  const supabase = db();
  if (!supabase) return store.verifications.filter((v) => v.kind === kind && v.verified_at).length;
  const { count, error } = await supabase
    .from("email_verifications")
    .select("*", { count: "exact", head: true })
    .eq("kind", kind)
    .not("verified_at", "is", null);
  if (error) throw error;
  return count ?? 0;
}

export async function confirmVerification(userId, kind, code) {
  const supabase = db();
  const now = new Date().toISOString();

  if (!supabase) {
    const v = store.verifications.find((v) => v.user_id === userId && v.kind === kind);
    if (!v || v.code !== code || v.expires_at < now) return false;
    v.verified_at = now;
    return true;
  }

  const { data, error } = await supabase
    .from("email_verifications")
    .select("*")
    .eq("user_id", userId)
    .eq("kind", kind)
    .eq("code", code)
    .maybeSingle();
  if (error) throw error;
  if (!data || data.expires_at < now) return false;

  const { error: updateError } = await supabase
    .from("email_verifications")
    .update({ verified_at: now })
    .eq("id", data.id);
  if (updateError) throw updateError;
  return true;
}
