import { FIRST_MOD_EMAIL, normalizeEmail } from "@/lib/modConfig";
import { getRequestUser } from "@/lib/serverAuth";
import { getModEmails, requireMod } from "@/lib/serverMods";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function GET() {
  try {
    const user = await getRequestUser();
    const mod = await requireMod(user);
    if (!mod.ok) return mod.response;

    const emails = await getModEmails();
    return Response.json({ emails });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const user = await getRequestUser();
    const mod = await requireMod(user);
    if (!mod.ok) return mod.response;

    const { email } = await request.json();
    const normalized = normalizeEmail(email);
    if (!normalized || !normalized.includes("@")) {
      return Response.json({ error: "Valid email required" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return Response.json({ error: "Supabase is not configured for mod writes" }, { status: 503 });
    }

    const { error } = await supabase
      .from("mod_emails")
      .insert({ email: normalized });

    if (error && error.code !== "23505") throw error;
    return Response.json({ emails: await getModEmails() });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

export async function DELETE(request) {
  try {
    const user = await getRequestUser();
    const mod = await requireMod(user);
    if (!mod.ok) return mod.response;

    const { email } = await request.json();
    const normalized = normalizeEmail(email);
    if (normalized === FIRST_MOD_EMAIL) {
      return Response.json({ error: "The first mod cannot be removed" }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();
    if (!supabase) {
      return Response.json({ error: "Supabase is not configured for mod writes" }, { status: 503 });
    }

    const { error } = await supabase
      .from("mod_emails")
      .delete()
      .eq("email", normalized);

    if (error) throw error;
    return Response.json({ emails: await getModEmails() });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
