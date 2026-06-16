import { createTier2Request } from "@/lib/serverIdeas";
import { getRequestUser } from "@/lib/serverAuth";

export async function POST(_request, { params }) {
  try {
    const user = await getRequestUser();
    if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });

    const { id } = await params;
    const accessRequest = await createTier2Request(id, user);
    return Response.json({ accessRequest });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

