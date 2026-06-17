import { getAllIdeas, getSeedIdeaRows, fromIdeaRow, toPublicIdea } from "@/lib/ideas";
import { getSupabaseAdmin } from "@/lib/supabase/server";

const store = globalThis.__calyxDemoStore ?? {
  ideas: getSeedIdeaRows(),
  ndas: [],
  accessRequests: [],
};
globalThis.__calyxDemoStore = store;

function supabaseOrNull() {
  return getSupabaseAdmin();
}

function publicFromRow(row) {
  return toPublicIdea(row);
}

export async function listPublicIdeas() {
  const supabase = supabaseOrNull();
  if (!supabase) return getAllIdeas();

  const { data, error } = await supabase
    .from("ideas")
    .select("id,user_id,type,sector,hook,market_size,stage,certificate_id,hash,timestamp,quality_score")
    .order("timestamp", { ascending: false });

  if (error) throw error;
  return data.map(publicFromRow);
}

export async function getIdeaPublic(id) {
  const supabase = supabaseOrNull();
  if (!supabase) return getAllIdeas().find((idea) => idea.id === id) ?? null;

  const { data, error } = await supabase
    .from("ideas")
    .select("id,user_id,type,sector,hook,market_size,stage,certificate_id,hash,timestamp,quality_score")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return publicFromRow(data);
}

export async function getIdeaRow(id) {
  const supabase = supabaseOrNull();
  if (!supabase) return fromIdeaRow(store.ideas.find((idea) => idea.id === id) ?? null);

  const { data, error } = await supabase
    .from("ideas")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw error;
  return fromIdeaRow(data);
}

export async function insertIdeaRow(row) {
  const supabase = supabaseOrNull();
  if (!supabase) {
    store.ideas.unshift(row);
    return fromIdeaRow(row);
  }

  const { data, error } = await supabase
    .from("ideas")
    .insert(row)
    .select("*")
    .single();

  if (error) throw error;
  return fromIdeaRow(data);
}

async function getRecord(table, fallback, ideaId, investorId) {
  const supabase = supabaseOrNull();
  if (!supabase) {
    return fallback.find((row) => row.idea_id === ideaId && row.investor_id === investorId) ?? null;
  }

  const { data, error } = await supabase
    .from(table)
    .select("*")
    .eq("idea_id", ideaId)
    .eq("investor_id", investorId)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getNda(ideaId, investorId) {
  return getRecord("ndas", store.ndas, ideaId, investorId);
}

export async function getAccessRequest(ideaId, investorId) {
  return getRecord("access_requests", store.accessRequests, ideaId, investorId);
}

export async function createNdaRequest(ideaId, user) {
  const existing = await getNda(ideaId, user.id);
  if (existing) return existing;

  const record = {
    id: crypto.randomUUID(),
    idea_id: ideaId,
    investor_id: user.id,
    investor_name: user.fullName,
    investor_email: user.email,
    status: "pending",
    signed_at: new Date().toISOString(),
    approved_at: null,
  };

  const supabase = supabaseOrNull();
  if (!supabase) {
    store.ndas.push(record);
    return record;
  }

  const { data, error } = await supabase
    .from("ndas")
    .insert(record)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function createTier2Request(ideaId, user) {
  const existing = await getAccessRequest(ideaId, user.id);
  if (existing) return existing;

  const record = {
    id: crypto.randomUUID(),
    idea_id: ideaId,
    investor_id: user.id,
    investor_name: user.fullName,
    investor_email: user.email,
    status: "pending",
    requested_at: new Date().toISOString(),
    approved_at: null,
  };

  const supabase = supabaseOrNull();
  if (!supabase) {
    store.accessRequests.push(record);
    return record;
  }

  const { data, error } = await supabase
    .from("access_requests")
    .insert(record)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function listFounderDashboard(userId) {
  const supabase = supabaseOrNull();
  if (!supabase) {
    const ideas = store.ideas
      .filter((idea) => idea.user_id === userId || idea.user_id === "demo-founder")
      .map(publicFromRow);
    const rows = [
      ...store.ndas.map((row) => ({ ...row, kind: "nda", tier: "Tier 1" })),
      ...store.accessRequests.map((row) => ({ ...row, kind: "access", tier: "Tier 2" })),
    ].filter((row) => row.status === "pending");
    const requests = rows.map((row) => {
      const idea = store.ideas.find((item) => item.id === row.idea_id);
      return {
        id: row.id,
        kind: row.kind,
        tier: row.tier,
        status: row.status,
        investorName: row.investor_name || row.investor_email || row.investor_id,
        investorEmail: row.investor_email,
        ideaId: row.idea_id,
        ideaHook: idea?.hook ?? "Untitled idea",
      };
    });
    return { ideas, requests };
  }

  const { data: ideasData, error: ideasError } = await supabase
    .from("ideas")
    .select("id,user_id,type,sector,hook,market_size,stage,certificate_id,hash,timestamp,quality_score")
    .in("user_id", [userId, "demo-founder"])
    .order("timestamp", { ascending: false });

  if (ideasError) throw ideasError;

  const ideaIds = ideasData.map((idea) => idea.id);
  if (ideaIds.length === 0) return { ideas: [], requests: [] };

  const [{ data: ndas, error: ndaError }, { data: access, error: accessError }] =
    await Promise.all([
      supabase.from("ndas").select("*").in("idea_id", ideaIds).eq("status", "pending"),
      supabase.from("access_requests").select("*").in("idea_id", ideaIds).eq("status", "pending"),
    ]);

  if (ndaError) throw ndaError;
  if (accessError) throw accessError;

  const ideaById = new Map(ideasData.map((idea) => [idea.id, idea]));
  const requests = [
    ...(ndas ?? []).map((row) => ({ ...row, kind: "nda", tier: "Tier 1" })),
    ...(access ?? []).map((row) => ({ ...row, kind: "access", tier: "Tier 2" })),
  ].map((row) => ({
    id: row.id,
    kind: row.kind,
    tier: row.tier,
    status: row.status,
    investorName: row.investor_name || row.investor_email || row.investor_id,
    investorEmail: row.investor_email,
    ideaId: row.idea_id,
    ideaHook: ideaById.get(row.idea_id)?.hook ?? "Untitled idea",
  }));

  return { ideas: ideasData.map(publicFromRow), requests };
}

export async function verifyRequestOwnership(kind, requestId, userId) {
  const table = kind === "nda" ? "ndas" : "access_requests";
  const fallback = kind === "nda" ? store.ndas : store.accessRequests;

  const supabase = supabaseOrNull();
  let row;
  if (!supabase) {
    row = fallback.find((item) => item.id === requestId) ?? null;
  } else {
    const { data, error } = await supabase
      .from(table)
      .select("idea_id")
      .eq("id", requestId)
      .maybeSingle();
    if (error) throw error;
    row = data;
  }

  if (!row) return false;
  const ideaId = row.idea_id;

  if (!supabase) {
    const idea = store.ideas.find((item) => item.id === ideaId);
    return idea?.user_id === userId || idea?.user_id === "demo-founder";
  }

  const { data: idea, error: ideaError } = await supabase
    .from("ideas")
    .select("user_id")
    .eq("id", ideaId)
    .maybeSingle();
  if (ideaError) throw ideaError;
  return idea?.user_id === userId;
}

export async function updateRequestStatus(kind, id, status) {
  const table = kind === "nda" ? "ndas" : "access_requests";
  const fallback = kind === "nda" ? store.ndas : store.accessRequests;
  const approvedAt = status === "approved" ? new Date().toISOString() : null;

  const supabase = supabaseOrNull();
  if (!supabase) {
    const row = fallback.find((item) => item.id === id);
    if (!row) return null;
    row.status = status;
    row.approved_at = approvedAt;
    return row;
  }

  const { data, error } = await supabase
    .from(table)
    .update({ status, approved_at: approvedAt })
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function listLedgerIdeas() {
  return listPublicIdeas();
}

export async function countIdeas() {
  const supabase = supabaseOrNull();
  if (!supabase) return store.ideas.length;
  const { count, error } = await supabase
    .from("ideas")
    .select("*", { count: "exact", head: true });
  if (error) throw error;
  return count ?? 0;
}
