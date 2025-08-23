// app/lib/useAuth.tsx
"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { onIdTokenChanged, signOut as fbSignOut } from "firebase/auth";
import { auth } from "~/lib/firebase";

type AppUser = {
  id: string;
  email: string;
  name?: string | null;
  role?: string | null;
  isPremium: boolean;
};

type AuthContextType = {
  user: AppUser | null;
  isPremium: boolean;
  loading: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Use Vite env for client-side API base
const API_URL = (import.meta as any).env?.VITE_API_URL ?? "http://localhost:3000";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    const current = auth.currentUser;
    if (!current) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const token = await current.getIdToken(/* forceRefresh */ true);
      const res = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        setUser(null);
      } else {
        const me = (await res.json()) as AppUser;
        setUser(me);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Runs on login/logout/refresh
    const unsub = onIdTokenChanged(auth, () => {
      setLoading(true);
      fetchMe();
    });
    // Initial run (in case we mounted after a login)
    fetchMe();
    return () => unsub();
  }, []);

  const value = useMemo<AuthContextType>(
    () => ({
      user,
      isPremium: !!user?.isPremium,
      loading,
      refresh: fetchMe,
      signOut: async () => {
        await fbSignOut(auth);
        setUser(null);
      },
    }),
    [user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within <AuthProvider>");
  return ctx;
}
