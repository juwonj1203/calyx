"use client";

import Link from "next/link";

const stageMeta = {
  "Concept Only":      { color: "text-cream/55",   bg: "bg-cream/8",      label: "Concept Only" },
  "Early Prototype":   { color: "text-blue-600",    bg: "bg-blue-50",      label: "Early Prototype" },
  "Tested Prototype":  { color: "text-amber-700",   bg: "bg-amber-50",     label: "Tested Prototype" },
  "Validated":         { color: "text-green-700",   bg: "bg-green-50",     label: "Validated" },
};

const typeMeta = {
  "Invention":     {
    bg: "bg-gold/10",  text: "text-gold",
    border: "border border-gold/25", label: "Invention",
  },
  "Business Idea": {
    bg: "bg-accent2/10", text: "text-accent2",
    border: "border border-accent2/25", label: "Business Idea",
  },
};

export default function IdeaCard({ idea, index = 0 }) {
  const type  = typeMeta[idea.type]  ?? typeMeta["Business Idea"];
  const stage = stageMeta[idea.stage] ?? stageMeta["Concept Only"];

  return (
    <div
      className="
        flex flex-col h-full
        bg-navy-light border border-cream-dark/10 rounded-2xl p-5
        transition-all duration-200
        hover:-translate-y-0.5 hover:border-cream-dark/25 hover:shadow-card
      "
      style={{
        opacity: 0,
        animation: "calyx-fade-in 0.45s ease forwards",
        animationDelay: `${index * 60}ms`,
        boxShadow: "0 14px 32px -26px rgba(40,34,20,0.25)",
      }}
    >
      {/* Top: type badge + status */}
      <div className="flex items-center justify-between mb-4">
        <span className={`text-xs font-semibold tracking-wide uppercase px-2 py-1 rounded-md ${type.bg} ${type.text} ${type.border}`}
          style={{ fontFamily: "var(--font-mono)", fontSize: 10, letterSpacing: "0.06em" }}
        >
          {type.label}
        </span>
        <span className="text-xs text-cream/40 flex items-center gap-1">🔒 Locked</span>
      </div>

      {/* Sector */}
      <span className="text-dimmer text-xs uppercase tracking-wide mb-2" style={{ fontFamily: "var(--font-mono)", fontSize: 10 }}>
        {idea.sector}
      </span>

      {/* Hook — card headline */}
      <h4
        className="text-cream text-base leading-snug font-semibold flex-1 mb-3"
        style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.01em" }}
      >
        {idea.hook}
      </h4>

      {/* Market size */}
      <p className="text-cream/50 text-xs mb-4 leading-relaxed">
        {idea.marketSize}
      </p>

      {/* Stage badge */}
      <div className="mb-5">
        <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${stage.bg} ${stage.color}`}>
          {stage.label}
        </span>
      </div>

      {/* CTA */}
      <Link
        href={`/ideas/${idea.id}`}
        className="
          block w-full text-center text-sm font-semibold text-gold
          py-2.5 rounded-xl tracking-wide
          border border-gold/25 bg-gold/5
          hover:bg-gold hover:text-navy hover:border-gold transition-colors duration-150
        "
        style={{ fontFamily: "var(--font-display)" }}
      >
        View pitch →
      </Link>
    </div>
  );
}
