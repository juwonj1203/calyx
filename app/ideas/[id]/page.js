"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";

const stageMeta = {
  "Concept Only":     { color: "text-muted",       bg: "bg-cream-dark/8" },
  "Early Prototype":  { color: "text-blue-600",    bg: "bg-blue-50" },
  "Tested Prototype": { color: "text-amber-700",   bg: "bg-amber-50" },
  "Validated":        { color: "text-green-700",   bg: "bg-green-50" },
};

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
    year: "numeric", month: "long", day: "numeric",
    hour: "numeric", minute: "2-digit", hour12: true,
  });
}

export default function IdeaDetailPage() {
  const { id } = useParams();
  const [idea, setIdea] = useState(undefined);

  useEffect(() => {
    let active = true;
    fetch(`/api/ideas/${id}`)
      .then((r) => r.status === 404 ? null : r.json())
      .then((data) => { if (active) setIdea(data?.idea ?? null); })
      .catch(() => { if (active) setIdea(null); });
    return () => { active = false; };
  }, [id]);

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
        <Link href="/feed" className="text-gold text-sm underline underline-offset-4">Back to Feed</Link>
      </div>
    );
  }

  const stage = stageMeta[idea.stage] ?? stageMeta["Concept Only"];
  const t1 = idea.tier1Content ?? {};
  const t2 = idea.tier2Content ?? {};

  return (
    <div className="min-h-screen bg-navy pb-28">
      <div className="max-w-3xl mx-auto px-4 pt-10 flex flex-col gap-6">
        <Link href="/feed" className="inline-flex items-center gap-1 text-cream/40 hover:text-gold text-sm tracking-wide transition-colors w-fit">
          ← Back to Feed
        </Link>

        {/* ── Tier 0: Public info ── */}
        <section className="border-l-4 border-gold bg-navy-light rounded-2xl p-8 flex flex-col gap-5 shadow-card">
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

        {/* ── Innovation detail ── */}
        {(t1.howItWorks || t1.whyExistingFail || t1.creatorBackground || t1.earlyEvidence) && (
          <section className="border border-cream-dark/12 bg-navy-light rounded-2xl p-8 flex flex-col gap-5 shadow-card">
            <h2 className="text-cream text-base font-semibold tracking-wide" style={{ fontFamily: "var(--font-display)" }}>
              About the Idea
            </h2>
            <div className="flex flex-col gap-6">
              {t1.howItWorks && <Field label="How It Works">{t1.howItWorks}</Field>}
              {t1.whyExistingFail && <Field label="Why Existing Solutions Fail">{t1.whyExistingFail}</Field>}
              {t1.creatorBackground && <Field label="Creator Background">{t1.creatorBackground}</Field>}
              {t1.earlyEvidence && <Field label="Early Evidence">{t1.earlyEvidence}</Field>}
            </div>
          </section>
        )}

        {/* ── Opportunity detail ── */}
        {(t2.fullDetail || t2.seeking || t2.askingPrice || t2.roadmap || t2.contactEmail) && (
          <section className="border border-cream-dark/8 bg-navy-light rounded-2xl p-8 flex flex-col gap-5 shadow-card">
            <h2 className="text-cream text-base font-semibold tracking-wide" style={{ fontFamily: "var(--font-display)" }}>
              Opportunity
            </h2>
            <div className="flex flex-col gap-6">
              {t2.fullDetail && <Field label="Full Detail">{t2.fullDetail}</Field>}
              {t2.seeking && <Field label="Seeking">{t2.seeking}</Field>}
              {t2.askingPrice && <Field label="Asking Price / Terms">{t2.askingPrice}</Field>}
              {t2.roadmap && <Field label="Roadmap">{t2.roadmap}</Field>}
              {t2.contactEmail && <Field label="Contact Email">{t2.contactEmail}</Field>}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
