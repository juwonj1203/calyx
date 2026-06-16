import { getAccessRequest, getIdeaRow } from "@/lib/serverIdeas";
import { getRequestUser } from "@/lib/serverAuth";

export async function GET(_request, { params }) {
  try {
    const user = await getRequestUser();
    if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });

    const { id } = await params;
    const accessRequest = await getAccessRequest(id, user.id);
    if (accessRequest?.status !== "approved") {
      return Response.json({ error: "Approved access request required" }, { status: 403 });
    }

    const idea = await getIdeaRow(id);
    if (!idea) return Response.json({ error: "Idea not found" }, { status: 404 });

    return Response.json({
      content: idea.tier2Content,
      approvedAt: accessRequest.approved_at,
      viewerName: user.fullName,
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

