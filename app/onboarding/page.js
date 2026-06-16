"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useRole } from "@/lib/RoleContext";

export default function OnboardingPage() {
  const router = useRouter();
  const { setRole } = useRole();
  const [role, setLocalRole] = useState(null);

  useEffect(() => {
    const pending =
      typeof window !== "undefined"
        ? localStorage.getItem("calyx_pending_role")
        : null;

    const resolvedRole = pending === "innovator" ? "innovator" : "investor";
    setLocalRole(resolvedRole);
    setRole(resolvedRole);

    if (typeof window !== "undefined") {
      localStorage.removeItem("calyx_pending_role");
    }

    // Persist role to Clerk public metadata so it survives sign-out/new device
    fetch("/api/set-role", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role: resolvedRole }),
    }).catch(() => {
      // Non-fatal — role is already set locally
    });

    const t = setTimeout(() => {
      router.push(resolvedRole === "innovator" ? "/submit" : "/feed");
    }, 1500);

    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const messages = {
    innovator: "Your ideas are protected from the moment you post them.",
    investor:  "Discover breakthrough ideas from the next generation of innovators.",
  };

  return (
    <div className="min-h-screen bg-navy flex flex-col items-center justify-center gap-5 px-6">
      <span
        className="text-gold text-5xl font-semibold tracking-tight"
        style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
      >
        calyx
      </span>
      <h1
        className="text-cream text-3xl font-semibold text-center"
        style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
      >
        Welcome to Calyx
      </h1>
      {role && (
        <p className="text-cream/60 text-sm text-center max-w-sm leading-relaxed">
          {messages[role]}
        </p>
      )}
      <div className="flex gap-1.5 mt-4">
        {[0, 1, 2].map((i) => (
          <span
            key={i}
            className="w-1.5 h-1.5 rounded-full bg-gold/50"
            style={{ animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }}
          />
        ))}
      </div>
    </div>
  );
}
