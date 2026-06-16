import { auth, currentUser } from "@clerk/nextjs/server";

export async function getRequestUser() {
  const { userId } = await auth();
  if (!userId) return null;

  const user = await currentUser();
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const fullName =
    user?.fullName ??
    [user?.firstName, user?.lastName].filter(Boolean).join(" ") ??
    email;
  const role = user?.publicMetadata?.role;

  return {
    id: userId,
    email,
    fullName: fullName || email || userId,
    role: role === "innovator" || role === "investor" ? role : "investor",
  };
}

