"use client";

import { useState } from "react";
import Link from "next/link";
import { useRole } from "@/lib/RoleContext";

const SECTORS = [
  "MedTech", "CleanTech", "Consumer Products",
  "EdTech", "FinTech", "AgriTech", "Software",
];

const inputBase =
  "w-full bg-warm-field border text-cream text-sm rounded-xl px-3 py-2.5 " +
  "focus:outline-none focus:border-gold focus:bg-navy-light placeholder:text-cream/30 transition-colors";

function FieldLabel({ htmlFor, children }) {
  return (
    <label htmlFor={htmlFor} className="text-cream/50 text-xs uppercase tracking-widest font-semibold" style={{ fontFamily: "var(--font-mono)" }}>
      {children}
    </label>
  );
}

function SuccessState({ name }) {
  return (
    <div className="flex flex-col items-center text-center gap-6 py-10">
      <div className="w-20 h-20 rounded-full border-2 border-gold flex items-center justify-center bg-gold/8">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true">
          <path d="M5 13l4 4L19 7" stroke="#1a7f4a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className="flex flex-col gap-2">
        <h2 className="text-3xl font-semibold text-cream" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}>
          Verification complete
        </h2>
        {name && <p className="text-gold text-sm font-semibold tracking-wide">{name}</p>}
        <p className="text-cream/50 text-sm leading-relaxed max-w-sm mx-auto">
          You can now sign NDAs and express interest in ideas on Calyx.
        </p>
      </div>
      <Link
        href="/feed"
        className="px-8 py-3 bg-gold text-navy font-semibold text-sm tracking-wide rounded-xl hover:bg-gold-light transition-colors shadow-btn-green"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Browse Ideas
      </Link>
    </div>
  );
}

export default function VerifyPage() {
  const { isVerified: localVerified, verifiedName, setVerified } = useRole();

  const [name, setName]       = useState("");
  const [org, setOrg]         = useState("");
  const [role, setRole]       = useState("");
  const [sectors, setSectors] = useState([]);
  const [email, setEmail]     = useState("");
  const [code, setCode]       = useState("");
  const [nameErr, setNameErr] = useState(false);
  const [orgErr, setOrgErr]   = useState(false);
  const [emailErr, setEmailErr] = useState(false);
  const [error, setError]     = useState("");
  const [loading, setLoading] = useState(false);
  // phase: form | code | done
  const [phase, setPhase]     = useState("form");

  function toggleSector(s) {
    setSectors((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]);
  }

  async function handleSendCode() {
    const nErr = !name.trim();
    const oErr = !org.trim();
    const eErr = !email.trim() || !email.includes("@");
    setNameErr(nErr); setOrgErr(oErr); setEmailErr(eErr);
    if (nErr || oErr || eErr) return;

    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/verify/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "investor", email }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setPhase("code");
    } finally {
      setLoading(false);
    }
  }

  async function handleConfirmCode() {
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/verify/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ kind: "investor", code }),
      });
      const data = await res.json();
      if (!res.ok) { setError(data.error); return; }
      setVerified(name.trim(), org.trim(), sectors);
      setPhase("done");
    } finally {
      setLoading(false);
    }
  }

  if (localVerified) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center px-4">
        <div className="w-full max-w-md"><SuccessState name={verifiedName} /></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md flex flex-col gap-8">

        <div>
          <h1 className="text-4xl font-semibold text-gold mb-2" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.025em" }}>
            Investor Verification
          </h1>
          <p className="text-cream/50 text-sm leading-relaxed">
            Verify your email to sign NDAs and access gated idea content.
          </p>
        </div>

        {phase === "done" && <SuccessState name={name.trim()} />}

        {phase === "form" && (
          <div className="flex flex-col gap-6 bg-navy-light border border-cream-dark/12 rounded-2xl p-6 shadow-card">
            <div className="flex flex-col gap-2">
              <FieldLabel htmlFor="vname">Full Name</FieldLabel>
              <input id="vname" type="text" value={name} onChange={(e) => { setName(e.target.value); setNameErr(false); }} placeholder="Your full name"
                className={`${inputBase} ${nameErr ? "border-red-400/60" : "border-cream-dark/15"}`} />
              {nameErr && <p className="text-red-500 text-xs">Required.</p>}
            </div>

            <div className="flex flex-col gap-2">
              <FieldLabel htmlFor="vorg">Organization</FieldLabel>
              <input id="vorg" type="text" value={org} onChange={(e) => { setOrg(e.target.value); setOrgErr(false); }} placeholder="Company, fund, or institution"
                className={`${inputBase} ${orgErr ? "border-red-400/60" : "border-cream-dark/15"}`} />
              {orgErr && <p className="text-red-500 text-xs">Required.</p>}
            </div>

            <div className="flex flex-col gap-2">
              <FieldLabel htmlFor="vrole">Role</FieldLabel>
              <select id="vrole" value={role} onChange={(e) => setRole(e.target.value)} className={`${inputBase} border-cream-dark/15 cursor-pointer`}>
                <option value="">Select role…</option>
                {["Investor", "Company", "VC Fund", "Angel", "Other"].map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>

            <div className="flex flex-col gap-3">
              <FieldLabel>Sectors of Interest</FieldLabel>
              <div className="grid grid-cols-2 gap-2">
                {SECTORS.map((s) => (
                  <label key={s} className="flex items-center gap-2 cursor-pointer group">
                    <input type="checkbox" checked={sectors.includes(s)} onChange={() => toggleSector(s)} className="accent-gold" />
                    <span className="text-cream/60 text-sm group-hover:text-cream transition-colors">{s}</span>
                  </label>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <FieldLabel htmlFor="vemail">Verification Email</FieldLabel>
              <input id="vemail" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setEmailErr(false); setError(""); }}
                placeholder="you@company.com"
                className={`${inputBase} ${emailErr ? "border-red-400/60" : "border-cream-dark/15"}`} />
              {emailErr && <p className="text-red-500 text-xs">Valid email required.</p>}
            </div>

            {error && <p className="text-red-500 text-xs">{error}</p>}

            <button onClick={handleSendCode} disabled={loading}
              className="w-full py-3.5 bg-gold text-navy font-bold text-sm tracking-wide rounded-xl hover:bg-gold-light transition-colors shadow-btn-green disabled:opacity-50"
              style={{ fontFamily: "var(--font-display)" }}>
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
              <FieldLabel>Verification Code</FieldLabel>
              <input type="text" value={code} onChange={(e) => { setCode(e.target.value); setError(""); }}
                placeholder="123456" maxLength={6}
                className={`${inputBase} border-cream-dark/15 tracking-widest text-center text-lg`} />
            </div>
            {error && <p className="text-red-500 text-xs">{error}</p>}
            <button onClick={handleConfirmCode} disabled={loading || code.trim().length !== 6}
              className="w-full py-3.5 bg-gold text-navy font-bold text-sm tracking-wide rounded-xl hover:bg-gold-light transition-colors shadow-btn-green disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ fontFamily: "var(--font-display)" }}>
              {loading ? "Verifying…" : "Confirm Code"}
            </button>
            <button onClick={() => { setPhase("form"); setError(""); setCode(""); }}
              className="text-cream/35 text-xs hover:text-cream/60 transition-colors text-center">
              Use a different email
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
