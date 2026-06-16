import { updateRequestStatus, verifyRequestOwnership } from "@/lib/serverIdeas";
import { getRequestUser } from "@/lib/serverAuth";

export async function PATCH(request, { params }) {
  try {
    const user = await getRequestUser();
    if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
    if (user.role !== "innovator") {
      return Response.json({ error: "Innovator role required" }, { status: 403 });
    }

    const { kind, id } = await params;
    if (kind !== "nda" && kind !== "access") {
      return Response.json({ error: "Unknown request type" }, { status: 400 });
    }

    const { status } = await request.json();
    if (status !== "approved" && status !== "declined") {
      return Response.json({ error: "Invalid status" }, { status: 400 });
    }

    const owns = await verifyRequestOwnership(kind, id, user.id);
    if (!owns) {
      return Response.json({ error: "Not your idea" }, { status: 403 });
    }

    const row = await updateRequestStatus(kind, id, status);
    if (!row) return Response.json({ error: "Request not found" }, { status: 404 });

    return Response.json({ request: row });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

