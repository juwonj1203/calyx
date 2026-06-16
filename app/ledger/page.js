"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

function formatTimestamp(ts) {
  if (!ts) return "—";
  try {
    return new Date(ts).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });
  } catch {
    return ts;
  }
}

function RowSkeleton() {
  return (
    <tr className="border-b border-cream-dark/8 animate-pulse">
      {[40, 200, 80, 70, 100, 100].map((w, i) => (
        <td key={i} className="px-4 py-3">
          <div className="h-3 bg-cream/8 rounded" style={{ width: w }} />
        </td>
      ))}
    </tr>
  );
}

export default function LedgerPage() {
  const router = useRouter();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadLedger() {
      setLoading(true);
      try {
        const res = await fetch("/api/ledger");
        if (res.status === 403 || res.status === 401) {
          if (active) setDenied(true);
          return;
        }
        const data = await res.json();
        if (active) setEntries(data.ideas ?? []);
      } catch {
        if (active) setEntries([]);
      } finally {
        if (active) setLoading(false);
      }
    }

    loadLedger();
    return () => { active = false; };
  }, []);

  if (denied) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center px-4">
        <div className="bg-navy-light border border-cream-dark/12 rounded-2xl p-8 shadow-card max-w-md text-center">
          <h1
            className="text-3xl font-semibold text-cream mb-3"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
          >
            Access denied
          </h1>
          <p className="text-cream/50 text-sm leading-relaxed">
            The authorship ledger is restricted to Calyx moderators.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy pb-24">
      <div className="max-w-7xl mx-auto px-4 pt-12">

        {/* Header */}
        <div className="mb-10">
          <h1
            className="text-5xl font-semibold text-cream mb-4"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.025em" }}
          >
            Authorship Ledger
          </h1>
          <p className="text-cream/50 text-sm leading-relaxed max-w-2xl">
            This ledger records a cryptographic hash and timestamp for every idea the
            moment it is submitted. It proves who logged an idea first and cannot be
            altered retroactively.
          </p>
        </div>

        {/* Entry count */}
        <p className="text-dimmer text-xs uppercase tracking-widest mb-4" style={{ fontFamily: "var(--font-mono)" }}>
          {loading ? "Loading…" : `${entries.length} record${entries.length !== 1 ? "s" : ""}`}
        </p>

        {/* Table */}
        <div className="w-full overflow-x-auto rounded-2xl border border-cream-dark/12 shadow-card">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-navy-mid border-b border-cream-dark/12">
                {["Certificate ID", "Idea Hook", "Sector", "Type", "Hash", "Timestamp"].map((col) => (
                  <th
                    key={col}
                    className="text-left text-cream/40 text-xs uppercase tracking-widest font-semibold px-4 py-3 whitespace-nowrap"
                    style={{ fontFamily: "var(--font-mono)" }}
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 6 }).map((_, i) => <RowSkeleton key={i} />)
              ) : entries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center text-cream/30 text-sm py-16">
                    No records found.
                  </td>
                </tr>
              ) : (
                entries.map((idea, i) => (
                  <tr
                    key={idea.id}
                    onClick={() => router.push(`/ideas/${idea.id}`)}
                    className={`
                      border-b border-cream-dark/8 cursor-pointer
                      transition-colors duration-100
                      hover:bg-navy-mid
                      ${i % 2 === 0 ? "bg-navy" : "bg-navy-light"}
                    `}
                  >
                    {/* Certificate ID */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-gold font-mono text-xs">
                        {idea.certificateId ?? "—"}
                      </span>
                    </td>

                    {/* Hook */}
                    <td className="px-4 py-3 text-cream/75 max-w-xs">
                      <span className="line-clamp-2 leading-snug">
                        {idea.hook}
                      </span>
                    </td>

                    {/* Sector */}
                    <td className="px-4 py-3 text-dimmer whitespace-nowrap text-xs uppercase tracking-wide" style={{ fontFamily: "var(--font-mono)" }}>
                      {idea.sector}
                    </td>

                    {/* Type */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-md tracking-wide uppercase ${
                        idea.type === "Invention" || idea.type === "Physical Invention"
                          ? "bg-gold/10 text-gold border border-gold/25"
                          : "bg-accent2/10 text-accent2 border border-accent2/25"
                      }`} style={{ fontFamily: "var(--font-mono)", fontSize: 10 }}>
                        {idea.type}
                      </span>
                    </td>

                    {/* Hash */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-gold/60 font-mono text-xs">
                        {idea.hash ? `${idea.hash.slice(0, 16)}…` : "—"}
                      </span>
                    </td>

                    {/* Timestamp */}
                    <td className="px-4 py-3 text-cream/35 text-xs whitespace-nowrap" style={{ fontFamily: "var(--font-mono)" }}>
                      {formatTimestamp(idea.timestamp)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}
