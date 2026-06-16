"use client";

import { RoleProvider } from "@/lib/RoleContext";

export default function Providers({ children }) {
  return <RoleProvider>{children}</RoleProvider>;
}
