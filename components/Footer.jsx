import Link from "next/link";

/* Diamond mark for footer */
function DiamondMark() {
  return (
    <div
      style={{ width: 22, height: 22, borderRadius: 6, background: "#1a7f4a" }}
      className="flex items-center justify-center shrink-0"
    >
      <div style={{ width: 8, height: 8, background: "#211d15", transform: "rotate(45deg)" }} />
    </div>
  );
}

const columns = [
  {
    heading: "Product",
    links: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Browse Ideas", href: "/feed" },
      { label: "Safety", href: "#" },
    ],
  },
  {
    heading: "For Students",
    links: [
      { label: "Post an Idea", href: "/submit" },
      { label: "IP Protection", href: "#" },
      { label: "Resources", href: "#" },
    ],
  },
  {
    heading: "Company",
    links: [
      { label: "About", href: "#" },
      { label: "Get Verified", href: "/verify" },
      { label: "Ledger", href: "/ledger" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-auto" style={{ background: "#211d15", color: "#d8d2c4" }}>
      {/* Main section */}
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-10">

        {/* Logo + tagline */}
        <div className="flex flex-col gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <DiamondMark />
            <span
              className="text-white text-lg font-bold tracking-tight"
              style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
            >
              calyx
            </span>
          </Link>
          <p style={{ color: "#9b9282", fontSize: 13.5, lineHeight: 1.5, maxWidth: 240 }}>
            The marketplace where teen creativity meets capital — safely.
          </p>
          {/* Social placeholder icons */}
          <div className="flex gap-2 mt-1">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                style={{
                  width: 30, height: 30, borderRadius: 8,
                  background: "rgba(255,255,255,0.06)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  display: "inline-block",
                }}
              />
            ))}
          </div>
        </div>

        {/* Link columns */}
        {columns.map((col) => (
          <div key={col.heading} className="flex flex-col gap-3">
            <h3
              className="text-xs font-semibold tracking-widest uppercase"
              style={{ color: "#8d8676", fontFamily: "var(--font-mono)" }}
            >
              {col.heading}
            </h3>
            <ul className="flex flex-col gap-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-sm transition-colors"
                    style={{ color: "#cfc8ba" }}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom strip */}
      <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}>
        <div
          className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs"
          style={{ color: "#8d8676", fontFamily: "var(--font-mono)" }}
        >
          <span>© 2026 CALYX INC.</span>
          <span>PRIVACY · TERMS · COPPA</span>
        </div>
      </div>
    </footer>
  );
}
