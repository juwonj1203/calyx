"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useRole } from "@/lib/RoleContext";
import { submitIdeaAction } from "./actions";

/* ── Constants ───────────────────────────────────────────────── */

const ANIM_MESSAGES = [
  "Analyzing hook...",
  "Checking market data...",
  "Evaluating completeness...",
  "Running quality screen...",
];

const SECTORS = [
  "MedTech", "CleanTech", "Consumer Products",
  "EdTech", "FinTech", "AgriTech", "Software", "Other",
];

const STAGES = [
  "Concept Only", "Early Prototype", "Tested Prototype", "Validated",
];

const INITIAL = {
  type: "", sector: "", hook: "", marketSize: "", stage: "",
  howItWorks: "", whyExistingFail: "", creatorBackground: "", earlyEvidence: "",
  fullDetail: "", seeking: "", askingPrice: "", roadmap: "", contactEmail: "",
};

/* ── Shared field components ─────────────────────────────────── */

const base =
  "w-full bg-warm-field border text-cream text-sm rounded-xl px-3 py-3 " +
  "focus:outline-none focus:border-gold focus:bg-navy-light placeholder:text-cream/30 transition-colors";

function cls(error) {
  return error ? `${base} border-red-400/60` : `${base} border-cream-dark/15`;
}

function FieldWrap({ id, label, error, children }) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-cream/60 text-xs uppercase tracking-widest font-semibold" style={{ fontFamily: "var(--font-mono)" }}>
        {label}
      </label>
      {children}
      {error && <p className="text-red-500 text-xs">This field is required.</p>}
    </div>
  );
}

function FInput({ id, error, ...rest }) {
  return <input id={id} className={cls(error)} {...rest} />;
}

function FTextarea({ id, error, rows = 4, ...rest }) {
  return <textarea id={id} rows={rows} className={`${cls(error)} resize-none`} {...rest} />;
}

function FSelect({ id, error, children, ...rest }) {
  return (
    <select id={id} className={`${cls(error)} cursor-pointer`} {...rest}>
      {children}
    </select>
  );
}

function TierHeading({ tier, label, sub, borderColor }) {
  return (
    <div className={`border-b pb-4 mb-6 ${borderColor}`}>
      <span className="text-gold text-xs font-semibold tracking-widest uppercase" style={{ fontFamily: "var(--font-mono)" }}>
        {tier}
      </span>
      <h2 className="text-cream text-lg font-semibold mt-0.5" style={{ fontFamily: "var(--font-display)" }}>{label}</h2>
      <p className="text-cream/40 text-xs mt-1">{sub}</p>
    </div>
  );
}

/* ── Analyzing overlay ───────────────────────────────────────── */

function AnalyzingOverlay({ text }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-8" style={{ background: "rgba(28,24,16,0.95)" }}>
      <div className="flex flex-col items-center gap-3">
        <span
          className="text-6xl font-bold text-gold tracking-tight animate-pulse"
          style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
        >
          calyx
        </span>
        <div className="flex gap-1.5 mt-1">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="w-1.5 h-1.5 rounded-full"
              style={{ background: "rgba(26,127,74,0.7)", animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite` }}
            />
          ))}
        </div>
      </div>
      <p style={{ color: "rgba(216,210,196,0.7)", fontSize: 14, letterSpacing: "0.08em", minWidth: 220, textAlign: "center", fontFamily: "var(--font-mono)" }}>
        {text}
      </p>
    </div>
  );
}

/* ── Certificate overlay ─────────────────────────────────────── */

function Certificate({ screenResult, authRecord, idea }) {
  const router = useRouter();

  const verdictMap = {
    approved:   { label: "APPROVED",       fg: "text-green-700", bg: "bg-green-50",  border: "border-green-300" },
    review:     { label: "PENDING REVIEW", fg: "text-amber-700", bg: "bg-amber-50",  border: "border-amber-300" },
    needs_work: { label: "NEEDS WORK",     fg: "text-red-600",   bg: "bg-red-50",    border: "border-red-300" },
  };
  const vd = verdictMap[screenResult.verdict] ?? verdictMap.review;

  function handleView() {
    router.push("/ideas/" + idea.id);
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center px-4 overflow-y-auto">
      <div className="relative bg-navy-light border border-cream-dark/15 rounded-2xl w-full max-w-lg my-8 p-8 flex flex-col gap-5 shadow-card-lg">

        {/* Seal */}
        <div className="absolute top-6 right-6 w-14 h-14 rounded-full border-2 border-gold flex flex-col items-center justify-center gap-0.5 bg-navy">
          <span className="text-gold text-xs font-bold tracking-wider" style={{ fontFamily: "var(--font-display)" }}>
            CLX
          </span>
          <span className="text-gold text-xs leading-none">✦</span>
        </div>

        {/* Title */}
        <div className="pr-16">
          <p className="text-cream/40 text-xs uppercase tracking-widest font-semibold mb-1" style={{ fontFamily: "var(--font-mono)" }}>
            Certificate of Authorship
          </p>
          <h2
            className="text-cream text-2xl font-bold leading-tight"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
          >
            Calyx Ledger Entry
          </h2>
        </div>

        <div className="h-px bg-cream-dark/10" />

        {/* Certificate ID */}
        <div>
          <p className="text-cream/40 text-xs uppercase tracking-widest mb-1" style={{ fontFamily: "var(--font-mono)" }}>Certificate ID</p>
          <p className="text-gold font-mono text-sm font-semibold">{authRecord.certificateId}</p>
        </div>

        {/* Hash */}
        <div>
          <p className="text-cream/40 text-xs uppercase tracking-widest mb-1" style={{ fontFamily: "var(--font-mono)" }}>SHA-256 Hash</p>
          <p className="text-cream/40 font-mono text-xs break-all leading-relaxed">{authRecord.hash}</p>
        </div>

        {/* Timestamp */}
        <div>
          <p className="text-cream/40 text-xs uppercase tracking-widest mb-1" style={{ fontFamily: "var(--font-mono)" }}>Recorded</p>
          <p className="text-cream/65 text-sm">{authRecord.timestampHuman}</p>
        </div>

        {/* Score + verdict */}
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex flex-col items-center bg-cream/5 border border-cream-dark/10 rounded-xl px-6 py-3">
            <span className="text-cream text-3xl font-bold leading-none" style={{ fontFamily: "var(--font-display)" }}>{screenResult.score}</span>
            <span className="text-cream/40 text-xs uppercase tracking-widest mt-1" style={{ fontFamily: "var(--font-mono)" }}>Quality Score</span>
          </div>
          <span className={`text-sm font-bold px-4 py-2 rounded-full border tracking-widest uppercase ${vd.fg} ${vd.bg} ${vd.border}`} style={{ fontFamily: "var(--font-mono)" }}>
            {vd.label}
          </span>
        </div>

        {/* Feedback notes */}
        {screenResult.notes.length > 0 ? (
          <div>
            <p className="text-cream/40 text-xs uppercase tracking-widest mb-2" style={{ fontFamily: "var(--font-mono)" }}>Feedback</p>
            <ul className="flex flex-col gap-2">
              {screenResult.notes.map((note) => (
                <li key={note} className="flex items-start gap-2 text-cream/65 text-sm">
                  <span className="text-gold mt-0.5 shrink-0">›</span>
                  {note}
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="text-green-700 text-sm font-medium">✓ All quality checks passed.</p>
        )}

        <div className="h-px bg-cream-dark/10" />

        <button
          onClick={handleView}
          className="w-full py-3.5 bg-gold text-navy text-sm font-semibold tracking-widest uppercase rounded-xl hover:bg-gold-light transition-colors shadow-btn-green"
          style={{ fontFamily: "var(--font-display)" }}
        >
          View Your Idea →
        </button>
      </div>
    </div>
  );
}

/* ── Main page ───────────────────────────────────────────────── */

export default function SubmitPage() {
  const { role } = useRole();
  const [schoolVerified, setSchoolVerified] = useState(null); // null = loading
  const [form, setForm]           = useState(INITIAL);
  const [errors, setErrors]       = useState({});
  const [topError, setTopError]   = useState(false);
  const [phase, setPhase]         = useState("form");
  const [animText, setAnimText]   = useState(ANIM_MESSAGES[0]);
  const [screenResult, setScreenResult] = useState(null);
  const [authRecord, setAuthRecord]     = useState(null);
  const [createdIdea, setCreatedIdea]   = useState(null);

  useEffect(() => {
    if (role !== "innovator") return;
    fetch("/api/verify/status")
      .then((r) => r.json())
      .then((d) => setSchoolVerified(d.schoolVerified ?? false))
      .catch(() => setSchoolVerified(false));
  }, [role]);

  function field(key) {
    return (e) => {
      setForm((p) => ({ ...p, [key]: e.target.value }));
      setErrors((p) => ({ ...p, [key]: false }));
      setTopError(false);
    };
  }

  function f(key, extra = {}) {
    return { id: key, value: form[key], onChange: field(key), error: !!errors[key], ...extra };
  }

  function validate() {
    const next = {};
    for (const k of Object.keys(INITIAL)) {
      if (!form[k]?.trim()) next[k] = true;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  }

  function handleSubmit() {
    if (!validate()) {
      setTopError(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setPhase("analyzing");
  }

  useEffect(() => {
    if (phase !== "analyzing") return;

    let idx = 0;
    setAnimText(ANIM_MESSAGES[0]);

    const iv = setInterval(() => {
      idx += 1;
      if (idx < ANIM_MESSAGES.length) setAnimText(ANIM_MESSAGES[idx]);
    }, 800);

    const t = setTimeout(async () => {
      clearInterval(iv);
      const result = await submitIdeaAction(form);
      setScreenResult(result.screen);
      setAuthRecord(result.certificate);
      setCreatedIdea(result.idea);
      setPhase("certificate");
    }, 3500);

    return () => { clearInterval(iv); clearTimeout(t); };
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  if (role === "innovator" && schoolVerified === null) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center">
        <span className="w-2.5 h-2.5 rounded-full bg-gold animate-pulse" />
      </div>
    );
  }

  if (role === "innovator" && schoolVerified === false) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center px-4">
        <div className="flex flex-col items-center text-center gap-6 max-w-sm">
          <p className="text-cream text-base leading-relaxed font-semibold">
            School email required
          </p>
          <p className="text-cream/50 text-sm leading-relaxed">
            You need to verify a school or university email before posting ideas on Calyx.
          </p>
          <Link
            href="/verify-school"
            className="px-6 py-3 bg-gold text-navy font-semibold text-sm tracking-wide rounded-xl hover:bg-gold-light transition-colors shadow-btn-green"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Verify School Email →
          </Link>
        </div>
      </div>
    );
  }

  if (role === "investor") {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center px-4">
        <div className="flex flex-col items-center text-center gap-6 max-w-sm">
          <p className="text-cream text-base leading-relaxed">
            This area is for Young Innovators only.
          </p>
          <p className="text-cream/50 text-sm leading-relaxed">
            As an investor, you can browse and unlock ideas — but posting is
            reserved for innovators.
          </p>
          <Link
            href="/feed"
            className="px-6 py-3 bg-gold text-navy font-semibold text-sm tracking-wide rounded-xl hover:bg-gold-light transition-colors shadow-btn-green"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Browse Ideas →
          </Link>
        </div>
      </div>
    );
  }

  return (
    <>
      {phase === "analyzing" && <AnalyzingOverlay text={animText} />}

      {phase === "certificate" && screenResult && authRecord && (
        <Certificate screenResult={screenResult} authRecord={authRecord} idea={createdIdea} />
      )}

      <div className="min-h-screen bg-navy pb-28">
        <div className="max-w-2xl mx-auto px-4 pt-12 flex flex-col gap-10">

          {/* Page header */}
          <div>
            <h1
              className="text-5xl font-semibold text-cream mb-3"
              style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.025em" }}
            >
              Post Your Idea
            </h1>
            <p className="text-cream/50 text-sm leading-relaxed">
              Your idea is disclosed in three tiers — public details first, then deeper
              information unlocked only as investors demonstrate genuine trust.
            </p>
          </div>

          {/* Top validation error */}
          {topError && (
            <div className="bg-red-50 border border-red-300 text-red-700 text-sm px-4 py-3 rounded-xl">
              Please fill in all fields before submitting.
            </div>
          )}

          {/* ── TIER 0 ── */}
          <section className="flex flex-col gap-6 pl-6 border-l-4 border-gold">
            <TierHeading
              tier="Tier 0 — Public Information"
              label="What the world sees"
              sub="Compelling but non-revealing. This is your headline."
              borderColor="border-gold/20"
            />

            <FieldWrap id="type" label="Idea Type" error={errors.type}>
              <FSelect {...f("type")}>
                <option value="">Select type…</option>
                <option>Physical Invention</option>
                <option>Business Idea</option>
                <option>Product Concept</option>
              </FSelect>
            </FieldWrap>

            <FieldWrap id="sector" label="Sector" error={errors.sector}>
              <FSelect {...f("sector")}>
                <option value="">Select sector…</option>
                {SECTORS.map((s) => <option key={s}>{s}</option>)}
              </FSelect>
            </FieldWrap>

            <FieldWrap id="hook" label="Hook" error={errors.hook}>
              <FInput {...f("hook")} type="text" placeholder="One punchy sentence — the problem or opportunity your idea addresses." />
            </FieldWrap>

            <FieldWrap id="marketSize" label="Market / Opportunity Size" error={errors.marketSize}>
              <FInput {...f("marketSize")} type="text" placeholder='e.g. "$4.2B global wound care market"' />
            </FieldWrap>

            <FieldWrap id="stage" label="Stage" error={errors.stage}>
              <FSelect {...f("stage")}>
                <option value="">Select stage…</option>
                {STAGES.map((s) => <option key={s}>{s}</option>)}
              </FSelect>
            </FieldWrap>
          </section>

          {/* ── TIER 1 ── */}
          <section className="flex flex-col gap-6 pl-6 border-l-4 border-cream-dark/20">
            <TierHeading
              tier="Tier 1 — NDA Required"
              label="Revealed after NDA is signed"
              sub="Be thorough — this is your real pitch to serious investors."
              borderColor="border-cream-dark/10"
            />

            <FieldWrap id="howItWorks" label="How It Works" error={errors.howItWorks}>
              <FTextarea {...f("howItWorks")} placeholder="Explain the mechanism, process, or model in plain language." />
            </FieldWrap>

            <FieldWrap id="whyExistingFail" label="Why Existing Solutions Fail" error={errors.whyExistingFail}>
              <FTextarea {...f("whyExistingFail")} placeholder="What gap does your idea fill that nothing else does?" />
            </FieldWrap>

            <FieldWrap id="creatorBackground" label="Your Background" error={errors.creatorBackground}>
              <FTextarea {...f("creatorBackground")} rows={3} placeholder="Relevant experience, credentials, or domain expertise." />
            </FieldWrap>

            <FieldWrap id="earlyEvidence" label="Early Evidence or Validation" error={errors.earlyEvidence}>
              <FTextarea {...f("earlyEvidence")} rows={3} placeholder="Prototype results, user interviews, pilot data, early sales — any signal." />
            </FieldWrap>
          </section>

          {/* ── TIER 2 ── */}
          <section className="flex flex-col gap-6 pl-6 border-l-4 border-cream-dark/10">
            <TierHeading
              tier="Tier 2 — Formal Interest Required"
              label="Revealed after expressed intent"
              sub="Only investors who formally commit to confidentiality see this."
              borderColor="border-cream-dark/8"
            />

            <FieldWrap id="fullDetail" label="Full Technical or Business Detail" error={errors.fullDetail}>
              <FTextarea {...f("fullDetail")} rows={5} placeholder="Full breakdown — business model, technical specs, IP status, financials, go-to-market. Everything." />
            </FieldWrap>

            <FieldWrap id="seeking" label="What You're Seeking" error={errors.seeking}>
              <FSelect {...f("seeking")}>
                <option value="">Select…</option>
                {["Investment", "Licensing", "Acquisition", "Open to Offers"].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </FSelect>
            </FieldWrap>

            <FieldWrap id="askingPrice" label="Asking Price or Terms" error={errors.askingPrice}>
              <FInput {...f("askingPrice")} type="text" placeholder='e.g. "$500,000 for 15% equity" or "Licensing at 8% royalty"' />
            </FieldWrap>

            <FieldWrap id="roadmap" label="Roadmap or Next Steps" error={errors.roadmap}>
              <FTextarea {...f("roadmap")} rows={3} placeholder="Key milestones, timelines, and what you plan to do with the funding or partnership." />
            </FieldWrap>

            <FieldWrap id="contactEmail" label="Contact Email" error={errors.contactEmail}>
              <FInput {...f("contactEmail")} type="email" placeholder="your@email.com" />
            </FieldWrap>
          </section>

          {/* Submit */}
          <button
            onClick={handleSubmit}
            className="w-full py-4 bg-gold text-navy font-bold text-sm tracking-widest uppercase rounded-xl hover:bg-gold-light transition-colors shadow-btn-green"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Submit Idea for Screening
          </button>

        </div>
      </div>
    </>
  );
}
