"use client";

import { createContext, useContext, useState, useEffect } from "react";
import { useUser } from "@clerk/nextjs";

const RoleContext = createContext(null);

const DEFAULTS = {
  role: "investor",
  isVerified: false,
  verifiedName: "",
  verifiedOrg: "",
  interestedSectors: [],
};

function loadFromStorage() {
  if (typeof window === "undefined") return DEFAULTS;
  try {
    const saved = localStorage.getItem("calyx_role_context");
    if (saved) return { ...DEFAULTS, ...JSON.parse(saved) };
  } catch {
    // ignore parse errors
  }
  return DEFAULTS;
}

export function RoleProvider({ children }) {
  const { user, isLoaded } = useUser();
  const [state, setState] = useState(DEFAULTS);

  // Hydrate role: Clerk metadata takes priority when signed in
  useEffect(() => {
    if (!isLoaded) return;

    if (user) {
      const clerkRole = user.publicMetadata?.role;
      const local = loadFromStorage();
      // Start from localStorage for non-role fields (isVerified, etc.),
      // but override role with whatever Clerk knows
      setState({
        ...local,
        role:
          clerkRole === "innovator" || clerkRole === "investor"
            ? clerkRole
            : local.role,
      });
    } else {
      // Signed out — use localStorage only
      setState(loadFromStorage());
    }
  }, [isLoaded, user]);

  // Persist full state to localStorage on every change
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("calyx_role_context", JSON.stringify(state));
    }
  }, [state]);

  function toggleRole() {
    setState((prev) => ({
      ...prev,
      role: prev.role === "investor" ? "innovator" : "investor",
    }));
  }

  // Called by /onboarding after Clerk sign-up; also fires the API route there
  function setRole(newRole) {
    setState((prev) => ({ ...prev, role: newRole }));
  }

  function setVerified(name, org, sectors) {
    setState((prev) => ({
      ...prev,
      isVerified: true,
      verifiedName: name,
      verifiedOrg: org,
      interestedSectors: sectors,
    }));
  }

  return (
    <RoleContext.Provider value={{ ...state, toggleRole, setRole, setVerified }}>
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  const ctx = useContext(RoleContext);
  if (!ctx) throw new Error("useRole must be used inside RoleProvider");
  return ctx;
}
