import { getAccessRequest, getIdeaPublic, getNda } from "@/lib/serverIdeas";
import { getRequestUser } from "@/lib/serverAuth";

export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    const idea = await getIdeaPublic(id);
    if (!idea) return Response.json({ error: "Idea not found" }, { status: 404 });

    const user = await getRequestUser();
    const nda = user ? await getNda(id, user.id) : null;
    const accessRequest = user ? await getAccessRequest(id, user.id) : null;

    return Response.json({
      idea,
      viewer: {
        signedIn: Boolean(user),
        role: user?.role ?? "investor",
        name: user?.fullName ?? "",
        ndaStatus: nda?.status ?? "none",
        accessStatus: accessRequest?.status ?? "none",
        tier2ApprovedAt: accessRequest?.approved_at ?? null,
      },
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

