// app/components/auth/RequirePremium.tsx
"use client";

import React from "react";
import { useAuth } from "~/lib/useAuth";
import UpgradeNotice from "~/components/ui/UpgradeNotice";

export default function RequirePremium({ children }: { children: React.ReactNode }) {
  const { isPremium, loading } = useAuth();

  if (loading) return null; // or a spinner
  if (!isPremium) return <UpgradeNotice />;

  return <>{children}</>;
}
