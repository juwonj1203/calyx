import { getRequestUser } from "@/lib/serverAuth";
import { isVerified } from "@/lib/serverVerification";

export async function GET() {
  try {
    const user = await getRequestUser();
    if (!user) return Response.json({ schoolVerified: false, investorVerified: false });

    const [schoolVerified, investorVerified] = await Promise.all([
      isVerified(user.id, "school"),
      isVerified(user.id, "investor"),
    ]);

    return Response.json({ schoolVerified, investorVerified });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
