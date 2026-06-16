"use client";

import { useState, useEffect } from "react";
import { useRole } from "@/lib/RoleContext";
import IdeaCard from "@/components/IdeaCard";

const TYPE_FILTERS = [
  { label: "All",            value: "all" },
  { label: "Inventions",     value: "Invention" },
  { label: "Business Ideas", value: "Business Idea" },
];

function CardSkeleton() {
  return (
    <div className="flex flex-col gap-4 bg-navy-light border border-cream-dark/10 rounded-2xl p-5 animate-pulse shadow-card">
      <div className="flex items-center justify-between">
        <div className="h-5 w-24 bg-cream/8 rounded-md" />
        <div className="h-4 w-16 bg-cream/5 rounded" />
      </div>
      <div className="h-3 w-16 bg-cream/5 rounded" />
      <div className="flex flex-col gap-2 flex-1">
        <div className="h-4 w-full bg-cream/10 rounded" />
        <div className="h-4 w-5/6 bg-cream/10 rounded" />
      </div>
      <div className="h-3 w-2/3 bg-cream/5 rounded mt-2" />
      <div className="h-5 w-24 bg-cream/5 rounded-full" />
      <div className="h-10 w-full bg-cream/5 rounded-xl mt-1" />
    </div>
  );
}

function SearchIcon() {
  return (
    <svg width="40" height="40" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="7" stroke="#1a7f4a" strokeWidth="1.5" opacity="0.3" />
      <path d="M16.5 16.5L21 21" stroke="#1a7f4a" strokeWidth="1.5" strokeLinecap="round" opacity="0.3" />
      <path d="M9 11h4M11 9v4" stroke="#1a7f4a" strokeWidth="1.2" strokeLinecap="round" opacity="0.2" />
    </svg>
  );
}

export default function FeedPage() {
  const { role } = useRole();
  const [ideas, setIdeas]             = useState([]);
  const [loading, setLoading]         = useState(true);
  const [typeFilter, setTypeFilter]   = useState("all");
  const [sectorFilter, setSectorFilter] = useState("all");

  useEffect(() => {
    let active = true;

    async function loadIdeas() {
      setLoading(true);
      try {
        const res = await fetch("/api/ideas");
        const data = await res.json();
        if (active) setIdeas(data.ideas ?? []);
      } catch {
        if (active) setIdeas([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadIdeas();
    return () => { active = false; };
  }, []);

  const sectors = ["all", ...Array.from(new Set(ideas.map((i) => i.sector))).sort()];

  const filtered = ideas.filter((idea) => {
    const typeMatch   = typeFilter === "all"   || idea.type   === typeFilter;
    const sectorMatch = sectorFilter === "all" || idea.sector === sectorFilter;
    return typeMatch && sectorMatch;
  });

  const heading =
    role === "innovator" ? "All posted ideas" : "Discover breakthrough ideas";

  return (
    <div className="min-h-screen bg-navy">

      {/* ── Page header ───────────────────────────────────────── */}
      <div className="px-6 pt-14 pb-10 max-w-7xl mx-auto">
        <h1
          className="text-4xl sm:text-5xl font-semibold text-cream"
          style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.025em" }}
        >
          {heading}
        </h1>
        <p className="text-cream/45 mt-3 text-sm tracking-wide">
          {loading ? "Loading…" : `${filtered.length} idea${filtered.length !== 1 ? "s" : ""} shown`}
        </p>
      </div>

      {/* ── Filter bar ────────────────────────────────────────── */}
      <div className="sticky top-16 z-40 bg-navy-light border-b border-cream-dark/12" style={{ boxShadow: "0 2px 8px -4px rgba(40,34,20,0.12)" }}>
        <div className="max-w-7xl mx-auto px-6 py-3 flex flex-wrap items-center justify-between gap-3">

          {/* Type / sector filter chips */}
          <div className="flex items-center gap-2 flex-wrap">
            {TYPE_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setTypeFilter(f.value)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold tracking-wide uppercase transition-colors duration-150 ${
                  typeFilter === f.value
                    ? "bg-gold text-navy shadow-btn-green"
                    : "text-cream/55 hover:text-cream border border-cream-dark/15 hover:border-cream-dark/35 bg-navy-light"
                }`}
                style={{ fontFamily: "var(--font-mono)" }}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Sector dropdown */}
          <select
            value={sectorFilter}
            onChange={(e) => setSectorFilter(e.target.value)}
            className="bg-navy-light border border-cream-dark/15 text-cream/75 text-xs tracking-wide rounded-lg px-3 py-1.5 focus:outline-none focus:border-gold cursor-pointer transition-colors duration-150"
          >
            {sectors.map((s) => (
              <option key={s} value={s}>
                {s === "all" ? "All Sectors" : s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* ── Ideas grid ────────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-32 gap-4">
            <SearchIcon />
            <p className="text-cream/40 text-base">No ideas match your filters.</p>
            <button
              onClick={() => { setTypeFilter("all"); setSectorFilter("all"); }}
              className="text-gold text-sm underline underline-offset-4 hover:text-gold-light transition-colors"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((idea, i) => (
              <IdeaCard key={idea.id} idea={idea} index={i} />
            ))}
          </div>
        )}
      </div>

    </div>
  );
}
