"use client";

import { useState, useEffect } from "react";

const STORAGE_KEY = "calyx_tos_v1";

export default function TosGate({ children }) {
  const [agreed, setAgreed] = useState(true); // start true to avoid flash

  useEffect(() => {
    if (!localStorage.getItem(STORAGE_KEY)) setAgreed(false);
  }, []);

  function handleAgree() {
    localStorage.setItem(STORAGE_KEY, "1");
    setAgreed(true);
  }

  return (
    <>
      {children}
      {!agreed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 backdrop-blur-sm" style={{ background: "rgba(28,24,16,0.75)" }}>
          <div className="bg-navy-light border border-cream-dark/12 rounded-2xl w-full max-w-md p-8 flex flex-col gap-6 shadow-card-lg">

            <div className="flex flex-col gap-2">
              <span className="text-gold text-xs font-semibold tracking-widest uppercase" style={{ fontFamily: "var(--font-mono)" }}>
                Before you browse
              </span>
              <h2 className="text-2xl font-semibold text-cream" style={{ fontFamily: "var(--font-display)", letterSpacing: "-0.02em" }}>
                Age & Terms Check
              </h2>
            </div>

            <div className="flex flex-col gap-3 text-cream/60 text-sm leading-relaxed">
              <p>
                Calyx is a platform for STEM innovation proposals. The ideas posted here belong to their creators.
              </p>
              <p>
                By continuing, you confirm that:
              </p>
              <ul className="flex flex-col gap-1.5 pl-4 list-disc">
                <li>You are <strong className="text-cream">18 years of age or older</strong></li>
                <li>You will <strong className="text-cream">not use, reproduce, or commercialize</strong> any idea without explicit written permission from the creator</li>
                <li>You understand this platform is a <strong className="text-cream">demo proposal</strong> and all ideas are protected by their respective creators</li>
              </ul>
            </div>

            <button
              onClick={handleAgree}
              className="w-full py-3.5 bg-gold text-navy font-bold text-sm tracking-wide rounded-xl hover:bg-gold-light transition-colors shadow-btn-green"
              style={{ fontFamily: "var(--font-display)" }}
            >
              I agree — let me browse
            </button>

            <p className="text-cream/25 text-xs text-center">
              This confirmation is stored locally on your device.
            </p>
          </div>
        </div>
      )}
    </>
  );
}
