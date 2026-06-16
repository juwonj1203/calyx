"use client";

import { useState } from "react";
import Link from "next/link";

const inputBase =
  "w-full bg-warm-field border text-cream text-sm rounded-xl px-3 py-2.5 " +
  "focus:outline-none focus:border-gold focus:bg-navy-light placeholder:text-cream/30 transition-colors";

export default function VerifySchoolPage() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [phase, setPhase] = useState("email"); // email | code | done
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function sendCode() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/verify/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "school", email }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setPhase("code");
    } finally {
      setLoading(false);
    }
  }

  async function confirmCode() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/verify/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "school", code }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setPhase("done");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md flex flex-col gap-8">

        <div>
          <h1 className="text-4xl font-semibold text-gold mb-2" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.025em" }}>
            Verify School Email
          </h1>
          <p className="text-cream/50 text-sm leading-relaxed">
            You need a verified school or university email to post ideas on Calyx.
          </p>
        </div>

        {phase === "done" && (
          <div className="flex flex-col items-center text-center gap-6 py-10">
            <div className="w-20 h-20 rounded-full border-2 border-gold flex items-center justify-center bg-gold/8">
              <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M5 13l4 4L19 7" stroke="#1a7f4a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="text-3xl font-semibold text-cream" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}>
                School email verified!
              </h2>
              <p className="text-cream/50 text-sm leading-relaxed max-w-sm mx-auto">
                You can now post ideas on Calyx.
              </p>
            </div>
            <Link
              href="/submit"
              className="px-8 py-3 bg-gold text-navy font-semibold text-sm tracking-wide rounded-xl hover:bg-gold-light transition-colors shadow-btn-green"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Post Your Idea →
            </Link>
          </div>
        )}

        {phase === "email" && (
          <div className="flex flex-col gap-5 bg-navy-light border border-cream-dark/12 rounded-2xl p-6 shadow-card">
            <div className="flex flex-col gap-2">
              <label className="text-cream/50 text-xs uppercase tracking-widest font-semibold" style={{ fontFamily: "var(--font-mono)" }}>
                School Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(""); }}
                placeholder="you@school.edu"
                className={`${inputBase} border-cream-dark/15`}
              />
              <p className="text-cream/30 text-xs">Must end in .edu, .ac.uk, .edu.au, .k12.xx.us, etc.</p>
            </div>

            {error && <p className="text-red-500 text-xs">{error}</p>}

            <button
              onClick={sendCode}
              disabled={loading || !email.trim()}
              className="w-full py-3.5 bg-gold text-navy font-bold text-sm tracking-wide rounded-xl hover:bg-gold-light transition-colors shadow-btn-green disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {loading ? "Sending…" : "Send Verification Code"}
            </button>
          </div>
        )}

        {phase === "code" && (
          <div className="flex flex-col gap-5 bg-navy-light border border-cream-dark/12 rounded-2xl p-6 shadow-card">
            <p className="text-cream/60 text-sm">
              A 6-digit code was sent to <span className="text-gold font-semibold">{email}</span>. Check your inbox.
            </p>

            <div className="flex flex-col gap-2">
              <label className="text-cream/50 text-xs uppercase tracking-widest font-semibold" style={{ fontFamily: "var(--font-mono)" }}>
                Verification Code
              </label>
              <input
                type="text"
                value={code}
                onChange={(e) => { setCode(e.target.value); setError(""); }}
                placeholder="123456"
                maxLength={6}
                className={`${inputBase} border-cream-dark/15 tracking-widest text-center text-lg`}
              />
            </div>

            {error && <p className="text-red-500 text-xs">{error}</p>}

            <button
              onClick={confirmCode}
              disabled={loading || code.trim().length !== 6}
              className="w-full py-3.5 bg-gold text-navy font-bold text-sm tracking-wide rounded-xl hover:bg-gold-light transition-colors shadow-btn-green disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ fontFamily: "var(--font-display)" }}
            >
              {loading ? "Verifying…" : "Confirm Code"}
            </button>

            <button
              onClick={() => { setPhase("email"); setError(""); setCode(""); }}
              className="text-cream/35 text-xs hover:text-cream/60 transition-colors text-center"
            >
              Use a different email
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
