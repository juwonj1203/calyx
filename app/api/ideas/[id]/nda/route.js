import { createNdaRequest } from "@/lib/serverIdeas";
import { getRequestUser } from "@/lib/serverAuth";

export async function POST(_request, { params }) {
  try {
    const user = await getRequestUser();
    if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });

    const { id } = await params;
    const nda = await createNdaRequest(id, user);
    return Response.json({ nda });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

