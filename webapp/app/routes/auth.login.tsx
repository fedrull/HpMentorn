// app/routes/auth.login.tsx
"use client";

import { useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "~/lib/firebase";
import { Moon, Sun } from "lucide-react";
import { Button } from "~/components/ui/button";

const API_URL = (import.meta as any).env?.VITE_API_URL ?? "http://localhost:3000";

export default function AuthLoginPage() {
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("theme") === "dark";
  });

  const toggleTheme = () => {
    const v = !darkMode;
    setDarkMode(v);
    if (typeof document !== "undefined") {
      document.documentElement.classList.toggle("dark", v);
    }
    if (typeof window !== "undefined") {
      window.localStorage.setItem("theme", v ? "dark" : "light");
    }
  };

  const doGoogleLogin = async () => {
    setError(null);
    try {
      setStatus("Öppnar Google…");
      const { user } = await signInWithPopup(auth, googleProvider);
       
      const idToken = await user.getIdToken(true);

      setStatus("Synkar konto…");
      const r1 = await fetch(`${API_URL}/auth/firebase-login`, {
        method: "POST",
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!r1.ok) throw new Error(`firebase-login: ${r1.status}`);

      setStatus("Hämtar profil…");
      const r2 = await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!r2.ok) throw new Error(`auth/me: ${r2.status}`);

      // Allt klart → vidare!
      window.location.href = "/dashboard";
    } catch (e: any) {
      setError(e?.message ?? "Login failed");
      setStatus("");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="w-full max-w-md space-y-6 p-6 border rounded-xl shadow-sm bg-card relative">
        {/* Dark-mode */}
        <button
          onClick={toggleTheme}
          className="absolute top-4 right-4 p-2 rounded-lg bg-secondary text-secondary-foreground"
          aria-label="Växla tema"
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <h1 className="text-2xl font-bold text-center">Logga in</h1>

        {/* Google-knapp */}
        <Button onClick={doGoogleLogin} className="w-full">
          Fortsätt med Google
        </Button>

        {status && <p className="text-sm text-muted-foreground text-center">{status}</p>}
        {error && <p className="text-sm text-red-600 text-center">{error}</p>}

        {/* Valfritt: länk till terms/policy */}
        <p className="text-center text-xs text-muted-foreground">
          Genom att fortsätta godkänner du våra villkor och integritetspolicy.
        </p>
      </div>
    </div>
  );
}
