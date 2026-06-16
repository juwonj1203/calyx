import { getRequestUser } from "@/lib/serverAuth";
import { confirmVerification } from "@/lib/serverVerification";

export async function POST(request) {
  try {
    const user = await getRequestUser();
    if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });

    const { kind, code } = await request.json();
    if (kind !== "school" && kind !== "investor") {
      return Response.json({ error: "Invalid kind" }, { status: 400 });
    }

    const confirmed = await confirmVerification(user.id, kind, code.trim());
    if (!confirmed) {
      return Response.json({ error: "Invalid or expired code." }, { status: 400 });
    }

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
