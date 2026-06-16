import { getRequestUser } from "@/lib/serverAuth";
import { isModEmail } from "@/lib/serverMods";

export async function GET() {
  try {
    const user = await getRequestUser();
    const isMod = user ? await isModEmail(user.email) : false;
    return Response.json({ isMod, email: user?.email ?? "" });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}

