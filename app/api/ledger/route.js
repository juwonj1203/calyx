import { listLedgerIdeas } from "@/lib/serverIdeas";
import { getRequestUser } from "@/lib/serverAuth";
import { requireMod } from "@/lib/serverMods";

export async function GET() {
  try {
    const user = await getRequestUser();
    const mod = await requireMod(user);
    if (!mod.ok) return mod.response;

    const ideas = await listLedgerIdeas();
    return Response.json({ ideas });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
