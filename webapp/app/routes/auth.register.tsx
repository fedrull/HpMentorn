// app/routes/auth.register.tsx
"use client";

import { useEffect, useState } from "react";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "~/lib/firebase";
import { Moon, Sun } from "lucide-react";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";

const API_URL = (import.meta as any).env?.VITE_API_URL ?? "http://localhost:3000";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");
  const [error, setError] = useState<string | null>(null);

  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    if (typeof window !== "undefined") {
      window.localStorage.setItem("theme", darkMode ? "dark" : "light");
    }
  }, [darkMode]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      setStatus("Skapar konto…");
      const cred = await createUserWithEmailAndPassword(auth, email, password);

      // spara visningsnamn i Firebase-profilen (om angivet)
      if (name) {
        await updateProfile(cred.user, { displayName: name });
      }

      // hämta ID-token och synka användaren i din DB
      const idToken = await cred.user.getIdToken();
      setStatus("Synkar konto…");
      const r1 = await fetch(`${API_URL}/auth/firebase-login`, {
        method: "POST",
        headers: { Authorization: `Bearer ${idToken}` },
      });
      if (!r1.ok) throw new Error(`firebase-login: ${r1.status}`);

      // klart → vidare till dashboard
      window.location.href = "/dashboard";
    } catch (e: any) {
      setStatus("");
      setError(mapFirebaseError(e));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="w-full max-w-md space-y-6 p-6 border rounded-xl shadow-sm bg-card relative">
        {/* Dark-mode */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="absolute top-4 right-4 p-2 rounded-lg bg-secondary text-secondary-foreground"
          aria-label="Växla tema"
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <h1 className="text-2xl font-bold text-center">Skapa konto</h1>

        {error && <p className="text-red-600 text-sm text-center">{error}</p>}
        {status && <p className="text-sm text-muted-foreground text-center">{status}</p>}

        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm mb-1">
              Namn (valfritt)
            </label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm mb-1">
              E-post
            </label>
            <Input id="email" type="email" required
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm mb-1">
              Lösenord
            </label>
            <Input id="password" type="password" required
              value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>

          <Button type="submit" className="w-full">Skapa konto</Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Har du redan ett konto?{" "}
          <a href="/auth/login" className="text-primary underline">
            Logga in här
          </a>
        </p>
      </div>
    </div>
  );
}

function mapFirebaseError(e: any): string {
  const code = e?.code as string | undefined;
  switch (code) {
    case "auth/email-already-in-use":
      return "E-postadressen används redan.";
    case "auth/invalid-email":
      return "Ogiltig e-postadress.";
    case "auth/weak-password":
      return "Lösenordet är för svagt (minst 6 tecken).";
    default:
      return e?.message ?? "Kunde inte skapa konto.";
  }
}
