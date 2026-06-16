import { getIdeaRow } from "@/lib/serverIdeas";

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const idea = await getIdeaRow(id);
    if (!idea) return Response.json({ error: "Idea not found" }, { status: 404 });
    return Response.json({ idea });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
