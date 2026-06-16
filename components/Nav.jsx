"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  SignInButton,
  SignUpButton,
  UserButton,
  useAuth,
} from "@clerk/nextjs";
import { useRole } from "@/lib/RoleContext";

/* Diamond logo mark — matches mockup */
function DiamondMark({ size = 24 }) {
  const inner = Math.round(size * 0.375);
  return (
    <div
      style={{ width: size, height: size, borderRadius: Math.round(size * 0.29), background: "#1a7f4a" }}
      className="flex items-center justify-center shrink-0"
    >
      <div
        style={{ width: inner, height: inner, background: "#faf6ec", transform: "rotate(45deg)" }}
      />
    </div>
  );
}

function HamburgerIcon() {
  return (
    <svg width="22" height="16" viewBox="0 0 22 16" fill="none" aria-hidden="true">
      <rect y="0" width="22" height="2" rx="1" fill="#1a7f4a" />
      <rect y="7" width="22" height="2" rx="1" fill="#1a7f4a" />
      <rect y="14" width="22" height="2" rx="1" fill="#1a7f4a" />
    </svg>
  );
}

const coreLinks = [
  { label: "How it works", href: "/#how-it-works" },
  { label: "Browse Ideas", href: "/feed" },
  { label: "Post an Idea", href: "/submit" },
];

export default function Nav() {
  const { role, toggleRole } = useRole();
  const { isSignedIn, isLoaded } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [isMod, setIsMod] = useState(false);

  const isInnovator = role === "innovator";
  const roleLabel = isInnovator ? "Young Innovator" : "Investor / Company";
  const rolePillClass = isInnovator
    ? "bg-gold text-navy font-semibold"
    : "border border-gold text-gold";

  useEffect(() => {
    let active = true;

    async function loadModStatus() {
      if (!isLoaded || !isSignedIn) {
        setIsMod(false);
        return;
      }
      try {
        const res = await fetch("/api/mod/status");
        const data = await res.json();
        if (active) setIsMod(Boolean(data.isMod));
      } catch {
        if (active) setIsMod(false);
      }
    }

    loadModStatus();
    return () => { active = false; };
  }, [isLoaded, isSignedIn]);

  return (
    <nav className="sticky top-0 z-50 bg-navy border-b border-cream-dark/15">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">

        {/* Left: logo */}
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <DiamondMark size={26} />
          <span
            className="text-cream text-xl font-bold tracking-tight"
            style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}
          >
            calyx
          </span>
        </Link>

        {/* Center-right: desktop links */}
        <div className="hidden md:flex items-center gap-6 text-sm">
          {coreLinks.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="text-cream/65 hover:text-cream transition-colors"
            >
              {l.label}
            </Link>
          ))}

          {isInnovator && (
            <Link href="/dashboard" className="text-cream/65 hover:text-cream transition-colors">
              Dashboard
            </Link>
          )}

          {isMod && (
            <>
              <Link href="/ledger" className="text-cream/65 hover:text-cream transition-colors">
                Ledger
              </Link>
              <Link href="/mod" className="text-cream/65 hover:text-cream transition-colors">
                Mod Panel
              </Link>
            </>
          )}

          {/* Role toggle pill */}
          <button
            onClick={toggleRole}
            className={`px-3 py-1 rounded-full text-xs tracking-wide transition-colors ${rolePillClass}`}
          >
            {roleLabel}
          </button>

          {/* Clerk auth */}
          {isLoaded && !isSignedIn && (
            <>
              <SignInButton mode="modal">
                <button className="px-3 py-1.5 text-xs font-medium border border-cream-dark/25 text-cream/70 rounded-lg hover:border-cream-dark/50 hover:text-cream transition-colors">
                  Log in
                </button>
              </SignInButton>
              <SignUpButton mode="redirect">
                <button className="px-4 py-2 text-xs font-semibold bg-gold text-navy rounded-lg hover:bg-gold-light transition-colors shadow-btn-green">
                  Get started
                </button>
              </SignUpButton>
            </>
          )}
          {isLoaded && isSignedIn && (
            <UserButton afterSignOutUrl="/" />
          )}
        </div>

        {/* Hamburger button — mobile only */}
        <button
          className="md:hidden p-1"
          onClick={() => setMenuOpen((o) => !o)}
          aria-label="Toggle menu"
        >
          <HamburgerIcon />
        </button>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div className="md:hidden bg-navy-light border-t border-cream-dark/12 px-4 py-4 flex flex-col gap-4 text-sm shadow-card">
          {coreLinks.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              className="text-cream/65 hover:text-cream transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              {l.label}
            </Link>
          ))}

          {isInnovator && (
            <Link
              href="/dashboard"
              className="text-cream/65 hover:text-cream transition-colors"
              onClick={() => setMenuOpen(false)}
            >
              Dashboard
            </Link>
          )}

          {isMod && (
            <>
              <Link
                href="/ledger"
                className="text-cream/65 hover:text-cream transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                Ledger
              </Link>
              <Link
                href="/mod"
                className="text-cream/65 hover:text-cream transition-colors"
                onClick={() => setMenuOpen(false)}
              >
                Mod Panel
              </Link>
            </>
          )}

          <button
            onClick={() => { toggleRole(); setMenuOpen(false); }}
            className={`self-start px-3 py-1 rounded-full text-xs tracking-wide transition-colors ${rolePillClass}`}
          >
            {roleLabel}
          </button>

          {/* Clerk auth — mobile */}
          {isLoaded && !isSignedIn && (
            <>
              <SignInButton mode="modal">
                <button className="self-start px-3 py-1.5 text-xs font-medium border border-cream-dark/25 text-cream/70 rounded-lg hover:border-cream-dark/50 transition-colors">
                  Log in
                </button>
              </SignInButton>
              <SignUpButton mode="redirect">
                <button className="self-start px-4 py-2 text-xs font-semibold bg-gold text-navy rounded-lg hover:bg-gold-light transition-colors">
                  Get started
                </button>
              </SignUpButton>
            </>
          )}
          {isLoaded && isSignedIn && (
            <div className="self-start">
              <UserButton afterSignOutUrl="/" />
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
