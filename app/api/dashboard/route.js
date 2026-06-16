import { listFounderDashboard } from "@/lib/serverIdeas";
import { getRequestUser } from "@/lib/serverAuth";

export async function GET() {
  try {
    const user = await getRequestUser();
    if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
    if (user.role !== "innovator") {
      return Response.json({ error: "Innovator role required" }, { status: 403 });
    }

    const dashboard = await listFounderDashboard(user.id);
    return Response.json(dashboard);
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

