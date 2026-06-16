"use client";

import { useState } from "react";
import Link from "next/link";
import { SignUp } from "@clerk/nextjs";

/* ── Icons ───────────────────────────────────────────────────── */
function BulbIcon() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 2a7 7 0 0 1 5 11.9V16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1v-2.1A7 7 0 0 1 12 2Z"
        stroke="#1a7f4a" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9 17v1a3 3 0 0 0 6 0v-1" stroke="#1a7f4a" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="12" y1="6" x2="12" y2="10" stroke="#1a7f4a" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="10" y1="8" x2="14" y2="8" stroke="#1a7f4a" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function BriefcaseIcon() {
  return (
    <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="2" y="8" width="20" height="13" rx="2" stroke="#1a7f4a" strokeWidth="1.5" />
      <path d="M8 8V6a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" stroke="#1a7f4a" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="2" y1="14" x2="22" y2="14" stroke="#1a7f4a" strokeWidth="1.5" />
    </svg>
  );
}

/* ── Role card ───────────────────────────────────────────────── */
function RoleCard({ icon, heading, bullets, buttonLabel, variant, onClick }) {
  const isFilled = variant === "filled";
  return (
    <div className="flex flex-col gap-5 bg-navy-light border border-cream-dark/12 rounded-2xl p-7 flex-1 min-w-[260px] hover:border-cream-dark/30 hover:shadow-card transition-all">
      <div className="flex flex-col gap-3">
        {icon}
        <h2
          className="text-cream text-xl font-semibold"
          style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.01em" }}
        >
          {heading}
        </h2>
      </div>
      <ul className="flex flex-col gap-2 flex-1">
        {bullets.map((b) => (
          <li key={b} className="flex items-start gap-2 text-sm text-cream/55">
            <span className="text-gold shrink-0 mt-0.5">›</span>
            {b}
          </li>
        ))}
      </ul>
      <button
        onClick={onClick}
        className={`w-full py-3 rounded-xl text-sm font-semibold tracking-wide transition-colors ${
          isFilled
            ? "bg-gold text-navy hover:bg-gold-light shadow-btn-green"
            : "border border-cream-dark/20 text-cream hover:border-cream-dark/40 hover:bg-gold/5"
        }`}
        style={{ fontFamily: "var(--font-display)" }}
      >
        {buttonLabel}
      </button>
    </div>
  );
}

/* ── Main page ───────────────────────────────────────────────── */
export default function SignUpPage() {
  const [step, setStep] = useState("role");

  function chooseRole(role) {
    if (typeof window !== "undefined") {
      localStorage.setItem("calyx_pending_role", role);
    }
    setStep("clerk");
  }

  if (step === "clerk") {
    return (
      <div className="min-h-screen bg-navy flex flex-col items-center justify-center px-4 py-16 gap-6">
        <button
          onClick={() => setStep("role")}
          className="text-cream/40 text-sm hover:text-gold transition-colors self-start max-w-2xl w-full mx-auto"
        >
          ← Back
        </button>
        <SignUp forceRedirectUrl="/onboarding" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy flex flex-col items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl flex flex-col items-center gap-8">

        {/* Logo */}
        <div className="flex flex-col items-center gap-1">
          <span
            className="text-gold text-4xl font-bold tracking-tight"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
          >
            calyx
          </span>
          <h1
            className="text-cream text-2xl font-semibold"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.01em" }}
          >
            Join Calyx
          </h1>
          <p className="text-cream/45 text-sm tracking-wide mt-1">
            First, tell us who you are.
          </p>
        </div>

        {/* Role cards */}
        <div className="flex flex-col sm:flex-row gap-4 w-full">
          <RoleCard
            icon={<BulbIcon />}
            heading="Young Innovator"
            bullets={[
              "Post your ideas securely",
              "Control who sees your details",
              "Get discovered by real investors",
            ]}
            buttonLabel="Sign up as Innovator"
            variant="filled"
            onClick={() => chooseRole("innovator")}
          />
          <RoleCard
            icon={<BriefcaseIcon />}
            heading="Investor / Company"
            bullets={[
              "Browse breakthrough ideas",
              "Sign NDAs to unlock details",
              "Connect with the next generation",
            ]}
            buttonLabel="Sign up as Investor"
            variant="outlined"
            onClick={() => chooseRole("investor")}
          />
        </div>

        {/* Sign-in link */}
        <p className="text-cream/40 text-sm">
          Already have an account?{" "}
          <Link href="/sign-in" className="text-gold hover:text-gold-light transition-colors underline underline-offset-4">
            Sign in
          </Link>
        </p>

      </div>
    </div>
  );
}
