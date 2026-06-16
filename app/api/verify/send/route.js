import { getRequestUser } from "@/lib/serverAuth";
import { isSchoolDomain } from "@/lib/schoolDomains";
import { upsertVerification } from "@/lib/serverVerification";
import { resend } from "@/lib/resend";

function generateCode() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export async function POST(request) {
  try {
    const user = await getRequestUser();
    if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });

    const { kind, email } = await request.json();
    if (kind !== "school" && kind !== "investor") {
      return Response.json({ error: "Invalid kind" }, { status: 400 });
    }

    const normalized = (email ?? "").trim().toLowerCase();
    if (!normalized || !normalized.includes("@")) {
      return Response.json({ error: "Valid email required" }, { status: 400 });
    }

    if (kind === "school" && !isSchoolDomain(normalized)) {
      return Response.json(
        { error: "Must be a valid school or university email (e.g. name@school.edu)." },
        { status: 400 }
      );
    }

    const code = generateCode();
    await upsertVerification(user.id, kind, normalized, code);

    const isSchool = kind === "school";
    await resend.emails.send({
      from: "Calyx <onboarding@resend.dev>",
      to: normalized,
      subject: isSchool ? "Calyx — Verify your school email" : "Calyx — Verify your email",
      text: `Your Calyx verification code is: ${code}\n\nThis code expires in 15 minutes.\n\n— Calyx`,
    });

    return Response.json({ ok: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
