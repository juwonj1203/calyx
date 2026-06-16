"use client";

import { useEffect, useState } from "react";

export default function ModPage() {
  const [emails, setEmails] = useState([]);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [denied, setDenied] = useState(false);

  async function loadMods() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/mods");
      if (res.status === 401 || res.status === 403) {
        setDenied(true);
        return;
      }
      const data = await res.json();
      setEmails(data.emails ?? []);
    } catch {
      setError("Could not load moderator list.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadMods();
  }, []);

  async function addMod() {
    setError("");
    const res = await fetch("/api/mods", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not add moderator.");
      return;
    }
    setEmails(data.emails ?? []);
    setEmail("");
  }

  async function removeMod(target) {
    setError("");
    const res = await fetch("/api/mods", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: target }),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error ?? "Could not remove moderator.");
      return;
    }
    setEmails(data.emails ?? []);
  }

  if (denied) {
    return (
      <div className="min-h-screen bg-navy flex items-center justify-center px-4">
        <div className="bg-navy-light border border-cream-dark/12 rounded-2xl p-8 shadow-card max-w-md text-center">
          <h1 className="text-3xl font-semibold text-cream mb-3" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}>
            Access denied
          </h1>
          <p className="text-cream/50 text-sm leading-relaxed">The mod panel is restricted to Calyx moderators.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-navy pb-24">
      <div className="max-w-2xl mx-auto px-4 pt-12 flex flex-col gap-8">
        <div>
          <h1 className="text-5xl font-semibold text-cream mb-3" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.025em" }}>
            Mod Panel
          </h1>
          <p className="text-cream/50 text-sm leading-relaxed">
            Add or remove moderator emails. The first moderator is locked in configuration.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-300 text-red-600 text-sm px-4 py-3 rounded-xl">
            {error}
          </div>
        )}

        <section className="bg-navy-light border border-cream-dark/12 rounded-2xl p-6 shadow-card flex flex-col gap-4">
          <h2 className="text-cream text-lg font-semibold" style={{ fontFamily: "var(--font-display)" }}>
            Add Moderator
          </h2>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              type="email"
              placeholder="moderator@email.com"
              className="flex-1 bg-warm-field border border-cream-dark/15 text-cream text-sm rounded-xl px-3 py-3 focus:outline-none focus:border-gold placeholder:text-cream/30 transition-colors"
            />
            <button
              onClick={addMod}
              className="px-5 py-3 bg-gold text-navy font-semibold text-sm rounded-xl hover:bg-gold-light transition-colors shadow-btn-green"
            >
              Add
            </button>
          </div>
        </section>

        <section className="bg-navy-light border border-cream-dark/12 rounded-2xl p-6 shadow-card flex flex-col gap-4">
          <h2 className="text-cream text-lg font-semibold" style={{ fontFamily: "var(--font-display)" }}>
            Current Mods
          </h2>
          {loading ? (
            <p className="text-cream/40 text-sm">Loading...</p>
          ) : (
            <div className="flex flex-col divide-y divide-cream-dark/8">
              {emails.map((item) => (
                <div key={item} className="flex items-center justify-between gap-3 py-3">
                  <span className="text-cream/75 text-sm">{item}</span>
                  <button
                    onClick={() => removeMod(item)}
                    className="px-3 py-1.5 border border-red-300 bg-red-50 text-red-600 text-xs font-semibold rounded-lg hover:bg-red-100 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
