"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useRole } from "@/lib/RoleContext";

function mockStats(id) {
  let n = 0;
  for (let i = 0; i < id.length; i++) n += id.charCodeAt(i);
  const views = 40 + (n % 60);
  const t1 = 6 + (n % 10);
  const t2 = 1 + (n % 5);
  return { views, t1, t2 };
}

function StatBox({ value, label }) {
  return (
    <div className="flex-1 bg-navy-light border border-cream-dark/10 rounded-2xl px-6 py-5 flex flex-col gap-1 min-w-[140px] shadow-card">
      <span className="text-gold text-4xl font-bold leading-none" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}>{value}</span>
      <span className="text-cream/45 text-xs uppercase tracking-widest mt-1" style={{ fontFamily: "var(--font-mono)" }}>{label}</span>
    </div>
  );
}

function IdeaRow({ idea }) {
  const stats = mockStats(idea.id);
  const router = useRouter();

  return (
    <div
      onClick={() => router.push(`/ideas/${idea.id}`)}
      className="bg-navy-light border border-cream-dark/10 rounded-2xl p-5 flex flex-col gap-3 cursor-pointer hover:border-cream-dark/25 hover:shadow-card transition-all"
    >
      <p className="text-cream text-sm leading-snug font-medium">{idea.hook}</p>

      <div className="flex items-center gap-2 flex-wrap">
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-md tracking-wide uppercase ${
          idea.type === "Invention" || idea.type === "Physical Invention"
            ? "bg-gold/10 text-gold border border-gold/25"
            : "bg-accent2/10 text-accent2 border border-accent2/25"
        }`} style={{ fontFamily: "var(--font-mono)", fontSize: 10 }}>
          {idea.type}
        </span>
        <span className="text-dimmer text-xs uppercase tracking-wide" style={{ fontFamily: "var(--font-mono)" }}>{idea.sector}</span>
        <span className="ml-auto text-green-700 text-xs font-semibold tracking-widest uppercase border border-green-300 bg-green-50 px-2 py-0.5 rounded-full" style={{ fontFamily: "var(--font-mono)" }}>
          Live
        </span>
      </div>

      <p className="text-cream/35 text-xs">
        {stats.views} views
      </p>
    </div>
  );
}

function RequestRow({ req, onResolved }) {
  const [status, setStatus] = useState(req.status);

  async function updateStatus(nextStatus) {
    const res = await fetch(`/api/requests/${req.kind}/${req.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!res.ok) return;
    setStatus(nextStatus);
    onResolved(req.id, req.kind, nextStatus);
  }

  return (
    <div className="flex flex-col sm:flex-row sm:items-center gap-4 py-4 border-b border-cream-dark/8 last:border-0">
      <div className="flex-1 flex flex-col gap-1 min-w-0">
        <p className="text-cream text-sm font-medium">{req.investorName}</p>
        <p className="text-cream/40 text-xs leading-snug line-clamp-1">{req.ideaHook}</p>
        <span className={`self-start text-xs font-semibold px-2 py-0.5 rounded-full mt-0.5 ${
          req.tier === "Tier 1"
            ? "border border-cream-dark/20 text-cream/55"
            : "border border-gold/30 text-gold bg-gold/5"
        }`} style={{ fontFamily: "var(--font-mono)" }}>
          {req.tier} Access
        </span>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {status === "pending" ? (
          <>
            <button
              onClick={() => updateStatus("approved")}
              className="px-4 py-1.5 bg-green-50 border border-green-300 text-green-700 text-xs font-semibold rounded-lg tracking-wide hover:bg-green-100 transition-colors"
            >
              Approve
            </button>
            <button
              onClick={() => updateStatus("declined")}
              className="px-4 py-1.5 bg-red-50 border border-red-300 text-red-600 text-xs font-semibold rounded-lg tracking-wide hover:bg-red-100 transition-colors"
            >
              Decline
            </button>
          </>
        ) : (
          <span className={`text-xs font-semibold tracking-widest uppercase px-3 py-1.5 rounded-full border ${
            status === "approved" ? "text-green-700 border-green-300 bg-green-50" : "text-red-600 border-red-300 bg-red-50"
          }`} style={{ fontFamily: "var(--font-mono)" }}>
            {status === "approved" ? "Approved" : "Declined"}
          </span>
        )}
      </div>
    </div>
  );
}

function WrongRole({ toggleRole }) {
  return (
    <div className="min-h-screen bg-navy flex items-center justify-center px-4">
      <div className="flex flex-col items-center text-center gap-6 max-w-sm">
        <p className="text-cream/60 text-base leading-relaxed">
          Switch to Young Innovator mode to view your dashboard.
        </p>
        <button
          onClick={toggleRole}
          className="px-6 py-3 bg-gold text-navy font-semibold text-sm tracking-wide rounded-xl hover:bg-gold-light transition-colors shadow-btn-green"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Switch to Innovator Mode
        </button>
        <Link href="/submit" className="text-cream/40 text-sm hover:text-gold transition-colors">
          Or post an idea first
        </Link>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="bg-navy-light border border-cream-dark/10 rounded-2xl p-5 flex flex-col gap-3 animate-pulse">
      <div className="h-3 w-full bg-cream/8 rounded" />
      <div className="h-3 w-4/5 bg-cream/8 rounded" />
      <div className="h-4 w-20 bg-cream/8 rounded mt-1" />
    </div>
  );
}

export default function DashboardPage() {
  const { role, toggleRole } = useRole();
  const [ideas, setIdeas] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [serverMessage, setServerMessage] = useState("");

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      if (role !== "innovator") {
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const res = await fetch("/api/dashboard");
        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          if (active) {
            setServerMessage(data.error ?? "Sign in as an innovator to load live dashboard data.");
            setIdeas([]);
            setRequests([]);
          }
          return;
        }
        const data = await res.json();
        if (active) {
          setIdeas(data.ideas ?? []);
          setRequests(data.requests ?? []);
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    loadDashboard();
    return () => { active = false; };
  }, [role]);

  if (role !== "innovator") return <WrongRole toggleRole={toggleRole} />;

  const totalIdeas = ideas.length;
  const totalT1 = requests.filter((req) => req.tier === "Tier 1").length;
  const totalT2 = requests.filter((req) => req.tier === "Tier 2").length;

  function handleResolved(id, kind) {
    setRequests((current) => current.filter((req) => !(req.id === id && req.kind === kind)));
  }

  return (
    <div className="min-h-screen bg-navy pb-24">
      <div className="max-w-4xl mx-auto px-4 pt-12 flex flex-col gap-10">
        <div>
          <h1 className="text-5xl font-semibold text-cream mb-1" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.025em" }}>
            My Dashboard
          </h1>
          <p className="text-cream/45 text-sm tracking-wide">Innovator Overview</p>
        </div>

        {serverMessage && (
          <div className="bg-amber-50 border border-amber-300 text-amber-700 text-sm px-4 py-3 rounded-xl">
            {serverMessage}
          </div>
        )}

        <div className="flex flex-wrap gap-4">
          <StatBox value={totalIdeas} label="Total Ideas Posted" />
          <StatBox value={totalT1} label="Pending Tier 1 Requests" />
          <StatBox value={totalT2} label="Pending Tier 2 Requests" />
        </div>

        <section className="flex flex-col gap-4">
          <h2 className="text-cream text-lg font-semibold tracking-wide" style={{ fontFamily: "var(--font-display)" }}>
            Posted Ideas
          </h2>
          {loading ? (
            <div className="flex flex-col gap-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          ) : ideas.length === 0 ? (
            <div className="flex flex-col gap-3 items-start">
              <p className="text-cream/40 text-sm">No ideas are available for this dashboard yet.</p>
              <Link href="/submit" className="text-gold text-sm underline underline-offset-4 hover:text-gold-light">
                Post your first idea
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {ideas.map((idea) => <IdeaRow key={idea.id} idea={idea} />)}
            </div>
          )}
        </section>

        <section className="flex flex-col gap-4">
          <h2 className="text-cream text-lg font-semibold tracking-wide" style={{ fontFamily: "var(--font-display)" }}>
            Pending Access Requests
          </h2>
          <div className="bg-navy-light border border-cream-dark/10 rounded-2xl px-6 py-2 shadow-card">
            {requests.length === 0 ? (
              <p className="text-cream/40 text-sm py-6">No pending requests.</p>
            ) : (
              requests.map((req) => (
                <RequestRow key={`${req.kind}-${req.id}`} req={req} onResolved={handleResolved} />
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
