import { listPublicIdeas } from "@/lib/serverIdeas";

export async function GET() {
  try {
    const ideas = await listPublicIdeas();
    return Response.json({ ideas });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

