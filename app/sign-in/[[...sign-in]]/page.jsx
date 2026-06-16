import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <div className="min-h-screen bg-navy flex items-center justify-center px-4 py-16">
      <SignIn />
    </div>
  );
}
