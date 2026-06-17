import Link from "next/link";
import RevealOnScroll from "@/components/RevealOnScroll";
import { countIdeas } from "@/lib/serverIdeas";
import { countVerified } from "@/lib/serverVerification";
import { countMonthlyVisits } from "@/lib/serverVisits";

export const metadata = {
  title: "Calyx — Teen Idea Marketplace",
  description:
    "Where middle and high schoolers pitch their inventions to real investors.",
};

/* ── How it works steps ─────────────────────────────────────── */
const steps = [
  {
    number: "1",
    title: "Students Post",
    subtitle: "School email required",
    borderClass: "border-gold",
    badgeClass: "bg-gold text-navy",
    items: [
      "Verify your school email (.edu or equivalent)",
      "Fill in your idea — hook, how it works, market size",
      "Add your asking price, roadmap, and contact info",
      "Submission is timestamped with an authorship certificate",
    ],
  },
  {
    number: "2",
    title: "Investors Browse",
    subtitle: "Open after 18+ ToS agreement",
    borderClass: "border-cream-dark/30",
    badgeClass: "bg-navy-mid text-cream",
    items: [
      "Agree to the Terms of Service — no account needed",
      "See every idea in full: pitch, how it works, opportunity",
      "Filter by sector, stage, and market size",
      "Browsing is subject to the creator's IP rights",
    ],
  },
  {
    number: "3",
    title: "Connect Directly",
    subtitle: "Reach out to the creator",
    borderClass: "border-cream-dark/10",
    badgeClass: "bg-navy text-cream border border-cream-dark/20",
    items: [
      "Contact info is visible on every listing",
      "Get Verified to signal you're a serious, trusted buyer",
      "Negotiate terms directly with the student",
      "All interactions are logged on the public Ledger",
    ],
  },
];

/* ── Page ───────────────────────────────────────────────────── */
export default async function Home() {
  const [ideasCount, monthlyVisits, studentsCount, investorsCount] = await Promise.all([
    countIdeas().catch(() => 0),
    countMonthlyVisits().catch(() => 0),
    countVerified("school").catch(() => 0),
    countVerified("investor").catch(() => 0),
  ]);

  const stats = [
    { value: ideasCount.toLocaleString(), label: "IDEAS POSTED" },
    { value: monthlyVisits.toLocaleString(), label: "VISITORS THIS MONTH" },
    { value: (studentsCount + investorsCount).toLocaleString(), label: "INNOVATORS & INVESTORS" },
    { value: "100%", label: "CREATOR-OWNED" },
  ];

  return (
    <div className="flex flex-col">

      {/* ── 1. HERO ─────────────────────────────────────────── */}
      <section className="min-h-screen bg-navy flex items-center justify-center px-6 py-24"
        style={{ background: "radial-gradient(900px 420px at 80% -8%, rgba(26,127,74,0.07), transparent 60%), radial-gradient(700px 380px at 0% 110%, rgba(98,68,232,0.05), transparent 60%), #faf6ec" }}
      >
        <div className="max-w-3xl w-full flex flex-col items-center text-center gap-8">
          {/* Badge pill */}
          <RevealOnScroll delay={0}>
            <div className="inline-flex items-center gap-2 text-gold border border-gold/30 bg-gold/8 rounded-full px-4 py-2 text-xs font-medium tracking-widest"
              style={{ fontFamily: "var(--font-mono)" }}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-gold inline-block" />
              Shark Tank, built for teens
            </div>
          </RevealOnScroll>

          <RevealOnScroll delay={80}>
            <h1
              className="text-5xl sm:text-7xl font-semibold text-cream leading-tight"
              style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.03em" }}
            >
              Where teen ideas meet{" "}
              <span className="text-gold">real investors.</span>
            </h1>
          </RevealOnScroll>

          <RevealOnScroll delay={160}>
            <p className="text-cream/60 text-lg leading-relaxed max-w-xl">
              Calyx is where middle and high schoolers pitch their inventions to vetted
              adult investors — with their intellectual property protected every step of the way.
            </p>
          </RevealOnScroll>

          <RevealOnScroll delay={240}>
            <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
              <Link
                href="/submit"
                className="px-7 py-4 bg-gold text-navy font-semibold text-base rounded-xl hover:bg-gold-light transition-colors shadow-btn-green"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Post as a Student →
              </Link>
              <Link
                href="/feed"
                className="px-7 py-4 bg-navy-light text-cream border border-cream-dark/15 font-semibold text-base rounded-xl hover:border-cream-dark/35 transition-colors"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Browse as an Investor
              </Link>
            </div>
            <div className="flex items-center justify-center gap-4 mt-5 text-xs text-gold" style={{ fontFamily: "var(--font-mono)" }}>
              <span>✓ COPPA-safe</span>
              <span className="text-cream-dark/20">|</span>
              <span>✓ IP-protected</span>
              <span className="text-cream-dark/20">|</span>
              <span>✓ Educator-backed</span>
            </div>
          </RevealOnScroll>

          {/* Stats strip */}
          <RevealOnScroll delay={320}>
            <div className="flex flex-wrap justify-center gap-10 mt-8 pt-8 border-t border-cream-dark/10 w-full max-w-2xl">
              {stats.map((s) => (
                <div key={s.label} className="text-center">
                  <div className="text-2xl sm:text-3xl font-semibold text-cream" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}>{s.value}</div>
                  <div className="text-dimmer text-xs mt-1" style={{ fontFamily: "var(--font-mono)" }}>{s.label}</div>
                </div>
              ))}
            </div>
          </RevealOnScroll>
        </div>
      </section>

      {/* ── 2. MISSION ──────────────────────────────────────── */}
      <section className="bg-navy-mid px-6 py-20">
        <div className="max-w-5xl mx-auto">
          <div className="grid md:grid-cols-2 gap-14 items-start">
            <RevealOnScroll>
              <div>
                <div className="text-xs font-semibold tracking-widest uppercase text-accent2 mb-4"
                  style={{ fontFamily: "var(--font-mono)" }}>
                  Our mission
                </div>
                <h2
                  className="text-3xl sm:text-4xl font-semibold text-cream leading-tight"
                  style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
                >
                  The best ideas don&apos;t wait for a diploma.
                </h2>
              </div>
            </RevealOnScroll>

            <RevealOnScroll delay={120}>
              <div className="flex flex-col gap-6">
                <p className="text-cream/60 leading-relaxed text-base">
                  Teenagers see problems adults stopped noticing — and invent around them daily.
                  Calyx gives that creativity a real stage and real capital, while making sure
                  young inventors keep ownership of what they make.
                </p>
                <div className="grid grid-cols-3 gap-4">
                  {[
                    { icon: "●", title: "Capture the spark", desc: "Turn a shower-thought into a structured pitch in minutes.", color: "bg-gold/10 text-gold" },
                    { icon: "◆", title: "Protect what's theirs", desc: "Every idea is timestamped and our ToS makes clear: no use without the creator's written permission.", color: "bg-accent2/10 text-accent2" },
                    { icon: "□", title: "Open the door", desc: "Connect directly with investors and mentors who can fund the work.", color: "bg-gold/10 text-gold" },
                  ].map((card) => (
                    <div key={card.title} className="bg-navy-light border border-cream-dark/8 rounded-2xl p-5 shadow-card">
                      <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-4 text-sm ${card.color}`}>
                        {card.icon}
                      </div>
                      <h4 className="text-cream text-sm font-semibold mb-2" style={{ fontFamily: "var(--font-display)" }}>{card.title}</h4>
                      <p className="text-cream/50 text-xs leading-relaxed">{card.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </section>

      {/* ── 3. HOW IT WORKS ─────────────────────────────────── */}
      <section id="how-it-works" className="bg-navy px-6 py-20">
        <div className="max-w-5xl mx-auto">
          <RevealOnScroll>
            <div className="flex items-center justify-between mb-9">
              <h2
                className="text-2xl sm:text-3xl font-semibold text-cream"
                style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
              >
                How Calyx works
              </h2>
              <span className="text-dimmer text-xs hidden sm:block" style={{ fontFamily: "var(--font-mono)" }}>
                3 SIMPLE STEPS
              </span>
            </div>
          </RevealOnScroll>

          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((step, i) => (
              <RevealOnScroll key={step.number} delay={i * 120}>
                <div className={`h-full flex flex-col gap-5 border-t-2 ${step.borderClass} pt-5 bg-navy`}>
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-bold px-2 py-0.5 rounded tracking-widest uppercase ${step.badgeClass}`}
                      style={{ fontFamily: "var(--font-mono)" }}
                    >
                      {step.number}
                    </span>
                  </div>
                  <div>
                    <h3
                      className="text-cream font-semibold text-lg"
                      style={{ fontFamily: "var(--font-display)" }}
                    >
                      {step.title}
                    </h3>
                    <p className="text-cream/45 text-xs mt-1 tracking-wide">
                      {step.subtitle}
                    </p>
                  </div>
                  <ul className="flex flex-col gap-2 mt-auto">
                    {step.items.map((item) => (
                      <li key={item} className="flex items-start gap-2 text-sm text-cream/65">
                        <span className="text-gold mt-0.5 shrink-0">›</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </section>

      {/* ── 4. WHO IT'S FOR ─────────────────────────────────── */}
      <section className="grid md:grid-cols-2">
        {/* Left — Students */}
        <div className="bg-navy-light px-10 py-20 flex flex-col gap-6 border-r border-cream-dark/10">
          <RevealOnScroll>
            <h2
              className="text-3xl font-semibold text-cream"
              style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
            >
              For Students
            </h2>
          </RevealOnScroll>
          <RevealOnScroll delay={100}>
            <p className="text-cream/55 leading-relaxed">
              Your idea deserves a real audience — starting now.
            </p>
            <ul className="mt-6 flex flex-col gap-4">
              {[
                "Verify your school email once, then post your full pitch — how it works, your background, your price, your terms.",
                "Every submission earns a timestamped authorship certificate logged on the Ledger, so you always have proof of who came first.",
                "Investors see your contact info and come to you — no chasing, no cold calls.",
              ].map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-cream/60 leading-relaxed">
                  <span className="text-gold mt-1 shrink-0 text-base">›</span>
                  {point}
                </li>
              ))}
            </ul>
          </RevealOnScroll>
        </div>

        {/* Right — Investors */}
        <div className="bg-gold px-10 py-20 flex flex-col gap-6">
          <RevealOnScroll>
            <h2
              className="text-3xl font-semibold text-navy"
              style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
            >
              For Investors &amp; Companies
            </h2>
          </RevealOnScroll>
          <RevealOnScroll delay={100}>
            <p className="text-navy/75 leading-relaxed">
              Find the ideas that matter — before everyone else does.
            </p>
            <ul className="mt-6 flex flex-col gap-4">
              {[
                "Browse all ideas in full — pitch, how it works, asking price, contact info — with just a quick 18+ ToS agreement. No account needed.",
                "Get Verified to signal you're a serious, trusted buyer and stand out to creators.",
                "Reach out directly — every listing includes the student's contact details so you can move fast.",
              ].map((point) => (
                <li key={point} className="flex items-start gap-3 text-sm text-navy/65 leading-relaxed">
                  <span className="text-navy/50 mt-1 shrink-0 text-base">›</span>
                  {point}
                </li>
              ))}
            </ul>
          </RevealOnScroll>
        </div>
      </section>

      {/* ── 5. FINAL CTA ────────────────────────────────────── */}
      <section className="bg-navy-mid px-6 py-28 flex items-center justify-center">
        <div className="max-w-2xl w-full flex flex-col items-center text-center gap-8">
          <RevealOnScroll>
            <h2
              className="text-4xl font-semibold text-cream"
              style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.025em" }}
            >
              Ready to share your next big idea?
            </h2>
          </RevealOnScroll>
          <RevealOnScroll delay={100}>
            <div className="flex flex-wrap items-center justify-center gap-4">
              <Link
                href="/feed"
                className="px-7 py-4 bg-gold text-navy font-semibold text-base rounded-xl hover:bg-gold-light transition-colors shadow-btn-green"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Browse Ideas
              </Link>
              <Link
                href="/submit"
                className="px-7 py-4 bg-navy-light text-cream border border-cream-dark/15 font-semibold text-base rounded-xl hover:border-cream-dark/35 transition-colors"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Post an Idea
              </Link>
            </div>
          </RevealOnScroll>
        </div>
      </section>

    </div>
  );
}
