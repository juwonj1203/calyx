"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useRole } from "@/lib/RoleContext";

const stageMeta = {
  "Concept Only":     { color: "text-cream/55",  bg: "bg-cream/8" },
  "Early Prototype":  { color: "text-blue-600",  bg: "bg-blue-50" },
  "Tested Prototype": { color: "text-amber-700", bg: "bg-amber-50" },
  "Validated":        { color: "text-green-700", bg: "bg-green-50" },
};

function LockIcon({ size = 24 }) {
  return (
    <svg width={size} height={Math.round(size * 1.15)} viewBox="0 0 18 20" fill="none" aria-hidden="true">
      <rect x="1" y="9" width="16" height="11" rx="2" stroke="#1a7f4a" strokeWidth="1.8" />
      <path d="M5 9V6a4 4 0 0 1 8 0v3" stroke="#1a7f4a" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="9" cy="15" r="1.5" fill="#1a7f4a" />
    </svg>
  );
}

function FieldLabel({ children }) {
  return (
    <p className="text-gold text-xs uppercase tracking-widest font-semibold mb-1" style={{ fontFamily: "var(--font-mono)" }}>
      {children}
    </p>
  );
}

function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1">
      <FieldLabel>{label}</FieldLabel>
      <p className="text-cream/75 text-sm leading-relaxed">{children}</p>
    </div>
  );
}

function formatTimestamp(ts) {
  if (!ts) return "—";
  return new Date(ts).toLocaleString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  });
}

function NdaModal({ ideaId, viewerName, onClose, onSign }) {
  const [name, setName] = useState(viewerName ?? "");
  const [agreed, setAgreed] = useState(false);
  const canSign = name.trim().length > 0 && agreed;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-navy-light border border-cream-dark/15 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-8 flex flex-col gap-6 shadow-card-lg">
        <h2 className="text-cream text-xl font-semibold" style={{ fontFamily: "var(--font-display)" }}>
          Non-Disclosure Agreement
        </h2>

        <div className="flex flex-col gap-4 text-cream/55 text-sm leading-relaxed">
          <p>
            This Non-Disclosure Agreement (&quot;Agreement&quot;) is entered into between the idea creator
            (&quot;Disclosing Party&quot;) and the undersigned individual or entity (&quot;Receiving Party&quot;) for
            evaluating the idea listed on Calyx (Idea ID: <span className="font-mono text-cream/40">{ideaId}</span>).
          </p>
          <p>
            The Receiving Party agrees to hold all Tier 1 information in strict confidence and not disclose,
            publish, replicate, or commercially use the disclosed material without written permission.
          </p>
          <p>
            Signing submits a pending NDA request to the founder for review.
          </p>
        </div>

        <div className="flex flex-col gap-2">
          <label className="text-cream/45 text-xs uppercase tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>
            Full Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full legal name"
            className="bg-navy border border-cream-dark/15 text-cream text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-gold placeholder:text-cream/25 transition-colors"
          />
        </div>

        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 accent-gold" />
          <span className="text-cream/65 text-sm">
            I have read and agree to the terms of this Non-Disclosure Agreement.
          </span>
        </label>

        <div className="flex gap-3 pt-1">
          <button onClick={onClose} className="flex-1 py-2.5 border border-cream-dark/15 text-cream/50 text-sm rounded-xl hover:border-cream-dark/30 transition-colors">
            Cancel
          </button>
          <button
            onClick={() => canSign && onSign()}
            disabled={!canSign}
            className={`flex-1 py-2.5 text-sm rounded-xl font-semibold tracking-wide transition-colors ${
              canSign ? "bg-gold text-navy hover:bg-gold-light cursor-pointer shadow-btn-green" : "bg-cream/8 text-cream/25 cursor-not-allowed"
            }`}
          >
            Sign &amp; Submit
          </button>
        </div>
      </div>
    </div>
  );
}

function InterestModal({ viewerName, onClose, onSubmit }) {
  const [name, setName] = useState(viewerName ?? "");
  const [org, setOrg] = useState("");
  const [message, setMessage] = useState("");
  const [agreed, setAgreed] = useState(false);
  const canSubmit = name.trim().length > 0 && org.trim().length > 0 && agreed;
  const inputCls = "bg-navy border border-cream-dark/15 text-cream text-sm rounded-xl px-3 py-2.5 focus:outline-none focus:border-gold placeholder:text-cream/25 transition-colors";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
      <div className="bg-navy-light border border-cream-dark/15 rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-8 flex flex-col gap-6 shadow-card-lg">
        <h2 className="text-cream text-xl font-semibold" style={{ fontFamily: "var(--font-display)" }}>
          Expression of Interest
        </h2>
        <p className="text-cream/55 text-sm leading-relaxed">
          Submit formal interest to request Tier 2 access. The founder must approve before private terms are returned by the server.
        </p>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <label className="text-cream/45 text-xs uppercase tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>Full Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className={inputCls} />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-cream/45 text-xs uppercase tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>Organization</label>
            <input type="text" value={org} onChange={(e) => setOrg(e.target.value)} placeholder="Company, fund, or institution" className={inputCls} />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-cream/45 text-xs uppercase tracking-widest" style={{ fontFamily: "var(--font-mono)" }}>
              Message <span className="normal-case text-cream/25">(optional)</span>
            </label>
            <textarea value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Briefly describe your interest..." rows={3} className={`${inputCls} resize-none`} />
          </div>
        </div>

        <label className="flex items-start gap-3 cursor-pointer">
          <input type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-0.5 accent-gold" />
          <span className="text-cream/65 text-sm">
            I agree to treat all disclosed Tier 2 information as strictly confidential.
          </span>
        </label>

        <div className="flex gap-3 pt-1">
          <button onClick={onClose} className="flex-1 py-2.5 border border-cream-dark/15 text-cream/50 text-sm rounded-xl hover:border-cream-dark/30 transition-colors">
            Cancel
          </button>
          <button
            onClick={() => canSubmit && onSubmit()}
            disabled={!canSubmit}
            className={`flex-1 py-2.5 text-sm rounded-xl font-semibold tracking-wide transition-colors ${
              canSubmit ? "bg-gold text-navy hover:bg-gold-light cursor-pointer shadow-btn-green" : "bg-cream/8 text-cream/25 cursor-not-allowed"
            }`}
          >
            Submit Interest
          </button>
        </div>
      </div>
    </div>
  );
}

function GateOverlay({ label, buttonText, onButtonClick, message, variant = "locked" }) {
  const declined = variant === "declined";
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 bg-navy-light/90 rounded-xl backdrop-blur-sm text-center px-4">
      <LockIcon size={28} />
      <p className="text-cream text-sm font-semibold tracking-wide">{label}</p>
      {message && <p className={declined ? "text-red-600 text-xs" : "text-amber-600 text-xs"}>{message}</p>}
      {buttonText && (
        <button
          onClick={onButtonClick}
          className="px-6 py-2.5 bg-gold text-navy text-sm font-semibold rounded-xl tracking-wide hover:bg-gold-light transition-colors shadow-btn-green"
        >
          {buttonText}
        </button>
      )}
    </div>
  );
}

export default function IdeaDetailPage() {
  const { id } = useParams();
  const { role } = useRole();

  const [idea, setIdea] = useState(undefined);
  const [viewer, setViewer] = useState(null);
  const [tier1Content, setTier1Content] = useState(null);
  const [tier2Content, setTier2Content] = useState(null);
  const [tier1State, setTier1State] = useState("locked");
  const [tier2State, setTier2State] = useState("locked");
  const [tier2ApprovedAt, setTier2ApprovedAt] = useState(null);
  const [showNdaModal, setShowNdaModal] = useState(false);
  const [showIntModal, setShowIntModal] = useState(false);
  const [gateMessage, setGateMessage] = useState("");

  async function loadTier1() {
    const res = await fetch(`/api/ideas/${id}/tier1`);
    if (!res.ok) return;
    const data = await res.json();
    setTier1Content(data.content);
    setTier1State("approved");
  }

  async function loadTier2() {
    const res = await fetch(`/api/ideas/${id}/tier2`);
    if (!res.ok) return;
    const data = await res.json();
    setTier2Content(data.content);
    setTier2ApprovedAt(data.approvedAt);
    setTier2State("approved");
  }

  useEffect(() => {
    let active = true;

    async function loadIdea() {
      try {
        const res = await fetch(`/api/ideas/${id}`);
        if (res.status === 404) {
          if (active) setIdea(null);
          return;
        }
        const data = await res.json();
        if (!active) return;
        setIdea(data.idea);
        setViewer(data.viewer);
        setTier1State(data.viewer?.ndaStatus === "approved" ? "approved" : data.viewer?.ndaStatus ?? "locked");
        setTier2State(data.viewer?.accessStatus === "approved" ? "approved" : data.viewer?.accessStatus ?? "locked");
        setTier2ApprovedAt(data.viewer?.tier2ApprovedAt ?? null);
      } catch {
        if (active) setIdea(null);
      }
    }

    loadIdea();
    return () => { active = false; };
  }, [id]);

  useEffect(() => {
    if (tier1State !== "pending" && tier2State !== "pending") return;

    const interval = setInterval(async () => {
      const res = await fetch(`/api/ideas/${id}`);
      if (!res.ok) return;
      const data = await res.json();
      setViewer(data.viewer);
      setTier1State(data.viewer?.ndaStatus === "approved" ? "approved" : data.viewer?.ndaStatus ?? "locked");
      setTier2State(data.viewer?.accessStatus === "approved" ? "approved" : data.viewer?.accessStatus ?? "locked");
      setTier2ApprovedAt(data.viewer?.tier2ApprovedAt ?? null);
    }, 3000);

    return () => clearInterval(interval);
  }, [id, tier1State, tier2State]);

  useEffect(() => {
    if (tier1State === "approved" && !tier1Content) loadTier1();
    if (tier2State === "approved" && !tier2Content) loadTier2();
  }, [tier1State, tier2State]); // eslint-disable-line react-hooks/exhaustive-deps

  if (idea === undefined) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center">
        <span className="w-2.5 h-2.5 rounded-full bg-gold animate-pulse" />
      </div>
    );
  }

  if (idea === null) {
    return (
      <div className="min-h-screen bg-navy flex flex-col items-center justify-center gap-4">
        <p className="text-cream text-xl">Idea not found.</p>
        <Link href="/feed" className="text-gold text-sm underline underline-offset-4">
          Back to Feed
        </Link>
      </div>
    );
  }

  async function handleNdaSubmit() {
    const res = await fetch(`/api/ideas/${id}/nda`, { method: "POST" });
    if (res.status === 401) {
      setGateMessage("Sign in before requesting access.");
      setShowNdaModal(false);
      return;
    }
    const data = await res.json();
    setTier1State(data.nda?.status ?? "pending");
    setShowNdaModal(false);
  }

  async function handleInterestSubmit() {
    const res = await fetch(`/api/ideas/${id}/access-request`, { method: "POST" });
    if (res.status === 401) {
      setGateMessage("Sign in before requesting access.");
      setShowIntModal(false);
      return;
    }
    const data = await res.json();
    setTier2State(data.accessRequest?.status ?? "pending");
    setShowIntModal(false);
  }

  const stage = stageMeta[idea.stage] ?? stageMeta["Concept Only"];
  const viewerName = viewer?.name || "Viewer";
  const watermarkText =
    `${viewerName} · ${formatTimestamp(tier2ApprovedAt)}`;

  return (
    <div className="min-h-screen bg-navy pb-28">
      {showNdaModal && (
        <NdaModal
          ideaId={idea.id}
          viewerName={viewerName}
          onClose={() => setShowNdaModal(false)}
          onSign={handleNdaSubmit}
        />
      )}
      {showIntModal && (
        <InterestModal
          viewerName={viewerName}
          onClose={() => setShowIntModal(false)}
          onSubmit={handleInterestSubmit}
        />
      )}

      <div className="max-w-3xl mx-auto px-4 pt-10 flex flex-col gap-6">
        <Link href="/feed" className="inline-flex items-center gap-1 text-cream/40 hover:text-gold text-sm tracking-wide transition-colors w-fit">
          Back to Feed
        </Link>

        <section className="border-l-4 border-gold bg-navy-light rounded-2xl p-8 flex flex-col gap-5 shadow-card">
          <span className="self-start text-gold text-xs font-semibold tracking-widest uppercase border border-gold/30 bg-gold/8 px-2.5 py-1 rounded-full" style={{ fontFamily: "var(--font-mono)" }}>
            Tier 0 - Public
          </span>

          <div className="flex items-center gap-3">
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-md tracking-widest uppercase ${
              idea.type === "Invention" ? "bg-gold/10 text-gold border border-gold/25" : "bg-accent2/10 text-accent2 border border-accent2/25"
            }`} style={{ fontFamily: "var(--font-mono)", fontSize: 10 }}>
              {idea.type}
            </span>
            <span className="text-dimmer text-xs uppercase tracking-wide" style={{ fontFamily: "var(--font-mono)" }}>{idea.sector}</span>
          </div>

          <h1 className="text-2xl font-semibold text-cream leading-snug" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}>
            {idea.hook}
          </h1>

          <div className="flex flex-wrap items-start gap-6">
            <div>
              <FieldLabel>Market Size</FieldLabel>
              <p className="text-cream/65 text-sm">{idea.marketSize}</p>
            </div>
            <div>
              <FieldLabel>Stage</FieldLabel>
              <span className={`inline-block text-xs font-medium px-2 py-0.5 rounded-full ${stage.bg} ${stage.color}`}>
                {idea.stage}
              </span>
            </div>
          </div>

          <div className="border-t border-cream-dark/10 pt-5 flex flex-col gap-1.5">
            <FieldLabel>Authorship Certificate</FieldLabel>
            <p className="text-gold text-xs font-mono">{idea.certificateId}</p>
            <p className="text-cream/20 text-xs font-mono break-all">{idea.hash}</p>
            <p className="text-cream/30 text-xs mt-0.5">Recorded: {formatTimestamp(idea.timestamp)}</p>
          </div>
        </section>

        <section className="border border-cream-dark/12 bg-navy-light rounded-2xl p-8 flex flex-col gap-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <span className="text-cream text-xs font-semibold tracking-widest uppercase border border-cream-dark/20 px-2.5 py-1 rounded-full" style={{ fontFamily: "var(--font-mono)" }}>
              Tier 1 - NDA Required
            </span>
            {tier1State === "approved" && (
              <span className="text-green-700 text-xs font-semibold tracking-widest uppercase border border-green-300 bg-green-50 px-2.5 py-1 rounded-full" style={{ fontFamily: "var(--font-mono)" }}>
                NDA Signed
              </span>
            )}
          </div>

          <div className="relative min-h-[260px]">
            {tier1Content ? (
              <div className="flex flex-col gap-6">
                <Field label="How It Works">{tier1Content.howItWorks}</Field>
                <Field label="Why Existing Solutions Fail">{tier1Content.whyExistingFail}</Field>
                <Field label="Creator Background">{tier1Content.creatorBackground}</Field>
                <Field label="Early Evidence">{tier1Content.earlyEvidence}</Field>
              </div>
            ) : (
              <div className="h-full min-h-[260px] rounded-xl border border-dashed border-cream-dark/15 bg-navy/50" />
            )}

            {!tier1Content && role === "innovator" && (
              <GateOverlay label="Only investors can unlock idea details." />
            )}
            {!tier1Content && role !== "innovator" && tier1State === "pending" && (
              <GateOverlay label="Pending founder review" message="Your NDA request has been submitted." />
            )}
            {!tier1Content && role !== "innovator" && tier1State === "declined" && (
              <GateOverlay label="Access Declined" message="The founder declined this NDA request." variant="declined" />
            )}
            {!tier1Content && role !== "innovator" && (tier1State === "locked" || tier1State === "none") && (
              <GateOverlay
                label="Sign NDA to Unlock"
                buttonText="Sign NDA"
                onButtonClick={() => setShowNdaModal(true)}
                message={gateMessage}
              />
            )}
          </div>
        </section>

        <section className="border border-cream-dark/8 bg-navy-light rounded-2xl p-8 flex flex-col gap-5 shadow-card">
          <div className="flex items-center justify-between gap-3">
            <span className="text-cream/45 text-xs font-semibold tracking-widest uppercase border border-cream-dark/10 px-2.5 py-1 rounded-full" style={{ fontFamily: "var(--font-mono)" }}>
              Tier 2 - Formal Interest
            </span>
            {tier2State === "approved" && (
              <span className="text-green-700 text-xs font-semibold tracking-widest uppercase border border-green-300 bg-green-50 px-2.5 py-1 rounded-full" style={{ fontFamily: "var(--font-mono)" }}>
                Interest Confirmed
              </span>
            )}
          </div>

          <div className="relative min-h-[260px]">
            {tier2Content && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden" aria-hidden="true">
                <span className="text-cream text-3xl font-bold whitespace-nowrap" style={{ transform: "rotate(-12deg)", opacity: 0.06 }}>
                  {watermarkText}
                </span>
              </div>
            )}

            {tier2Content ? (
              <div className="flex flex-col gap-6">
                <Field label="Full Detail">{tier2Content.fullDetail}</Field>
                <Field label="Seeking">{tier2Content.seeking}</Field>
                <Field label="Asking Price / Terms">{tier2Content.askingPrice}</Field>
                <Field label="Roadmap">{tier2Content.roadmap}</Field>
                <Field label="Contact Email">{tier2Content.contactEmail}</Field>
              </div>
            ) : (
              <div className="h-full min-h-[260px] rounded-xl border border-dashed border-cream-dark/15 bg-navy/50" />
            )}

            {!tier2Content && role === "innovator" && (
              <GateOverlay label="Only investors can unlock idea details." />
            )}
            {!tier2Content && role !== "innovator" && tier2State === "pending" && (
              <GateOverlay label="Pending founder review" message="Your access request has been submitted." />
            )}
            {!tier2Content && role !== "innovator" && tier2State === "declined" && (
              <GateOverlay label="Access Declined" message="The founder declined this access request." variant="declined" />
            )}
            {!tier2Content && role !== "innovator" && (tier2State === "locked" || tier2State === "none") && (
              <GateOverlay
                label="Express Interest to Unlock"
                buttonText="Express Interest"
                onButtonClick={() => setShowIntModal(true)}
                message={gateMessage}
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
