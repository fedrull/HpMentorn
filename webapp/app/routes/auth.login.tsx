// app/routes/auth.login.tsx
"use client";

import { useRef, useState, useEffect, useMemo } from "react";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { auth, googleProvider } from "~/lib/firebase";
import { Moon, Sun, Eye, EyeOff } from "lucide-react";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";

const API_URL = (import.meta as any).env?.VITE_API_URL ?? "http://localhost:3000";

export default function AuthLoginPage() {
  const redirectTo = useMemo(() => {
    if (typeof window === "undefined") return "/dashboard";
    const url = new URL(window.location.href);
    return url.searchParams.get("redirect") || "/dashboard";
  }, []);

  // Form state
  const [email, setEmail] = useState(() => {
    if (typeof window === "undefined") return "";
    return new URL(window.location.href).searchParams.get("email") || "";
  });
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  // UI state
  const [status, setStatus] = useState("");
  const [errorTop, setErrorTop] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  // Refs
  const emailRef = useRef<HTMLInputElement>(null);
  const pwRef = useRef<HTMLInputElement>(null);

  // Dark mode toggle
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

  // --- helpers ---
  function validate(): boolean {
    const errs: typeof fieldErrors = {};
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) errs.email = "Ange en giltig e-postadress.";
    if (!password) errs.password = "Ange ditt lösenord.";
    setFieldErrors(errs);
    if (errs.email) emailRef.current?.focus();
    else if (errs.password) pwRef.current?.focus();
    return Object.keys(errs).length === 0;
  }

  async function syncBackend(idToken: string) {
    const r1 = await fetch(`${API_URL}/auth/firebase-login`, {
      method: "POST",
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (!r1.ok) throw new Error(`firebase-login: ${r1.status}`);
    // Optional: hydrate
    try {
      await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
    } catch {}
  }

  // --- Google popup ---
  const doGoogleLogin = async () => {
    setErrorTop(null);
    try {
      setSubmitting(true);
      setStatus("Öppnar Google…");
      const { user } = await signInWithPopup(auth, googleProvider);
      const idToken = await user.getIdToken(true);
      setStatus("Synkar konto…");
      await syncBackend(idToken);
      window.location.href = redirectTo;
    } catch (e: any) {
      setStatus("");
      const code = e?.code as string | undefined;
      if (code === "auth/popup-closed-by-user") setErrorTop("Popup-fönstret stängdes.");
      else setErrorTop(e?.message ?? "Kunde inte logga in.");
    } finally {
      setSubmitting(false);
    }
  };

  // --- Email/password login ---
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorTop(null);

    if (!validate()) return;

    try {
      setSubmitting(true);
      setStatus("Loggar in…");
      const { user } = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await user.getIdToken(true);
      setStatus("Synkar konto…");
      await syncBackend(idToken);
      window.location.href = redirectTo;
    } catch (e: any) {
      setStatus("");
      const { top, emailErr, passwordErr } = mapEmailLoginError(e);
      setErrorTop(top);
      setFieldErrors({ email: emailErr, password: passwordErr });
      if (emailErr) emailRef.current?.focus();
      else if (passwordErr) pwRef.current?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  const onForgotPassword = async () => {
    setErrorTop(null);
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      setFieldErrors({ email: "Ange din e-post för att återställa lösenord." });
      emailRef.current?.focus();
      return;
    }
    try {
      setStatus("Skickar återställningsmail…");
      await sendPasswordResetEmail(auth, email);
      setStatus("Återställningsmail skickat. Kontrollera din inkorg.");
    } catch (e: any) {
      setStatus("");
      setErrorTop(e?.message ?? "Kunde inte skicka återställningsmail.");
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

        <h1 className="text-2xl font-bold text-center">Logga in</h1>

        {/* Google */}
        <Button onClick={doGoogleLogin} className="w-full" disabled={submitting}>
          Fortsätt med Google
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-card px-2 text-muted-foreground">eller</span>
          </div>
        </div>

        {errorTop && (
          <p role="alert" className="text-red-600 text-sm text-center" aria-live="assertive">
            {errorTop}
          </p>
        )}
        {status && (
          <p className="text-sm text-muted-foreground text-center" aria-live="polite">
            {status}
          </p>
        )}

        {/* Email/password form */}
        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="block text-sm mb-1">
              E-post
            </label>
            <Input
              id="email"
              ref={emailRef}
              type="email"
              autoComplete="email"
              required
              aria-invalid={!!fieldErrors.email}
              aria-describedby={fieldErrors.email ? "email-error" : undefined}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            {fieldErrors.email && (
              <p id="email-error" className="mt-1 text-xs text-red-600">
                {fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm mb-1">
              Lösenord
            </label>
            <div className="relative">
              <Input
                id="password"
                ref={pwRef}
                type={showPw ? "text" : "password"}
                autoComplete="current-password"
                required
                aria-invalid={!!fieldErrors.password}
                aria-describedby={fieldErrors.password ? "password-error" : undefined}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:opacity-80"
                aria-label={showPw ? "Dölj lösenord" : "Visa lösenord"}
              >
                {showPw ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {fieldErrors.password && (
              <p id="password-error" className="mt-1 text-xs text-red-600">
                {fieldErrors.password}
              </p>
            )}
          </div>

        <div className="flex items-center justify-between">
          <Button variant="link" type="button" onClick={onForgotPassword} className="px-0">
            Glömt lösenord?
          </Button>
        </div>

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Loggar in…" : "Logga in"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Har du inget konto?{" "}
          <a href={`/auth/register?email=${encodeURIComponent(email)}`} className="text-primary underline">
            Skapa konto
          </a>
        </p>
      </div>
    </div>
  );
}

function mapEmailLoginError(e: any): {
  top: string | null;
  emailErr?: string;
  passwordErr?: string;
} {
  const code = (e?.code as string | undefined) || "";
  switch (code) {
    case "auth/invalid-email":
      return { top: null, emailErr: "Ogiltig e-postadress." };
    case "auth/user-disabled":
      return { top: "Kontot är avaktiverat." };
    case "auth/user-not-found":
      return { top: "Hittar inget konto med den e-posten.", emailErr: "Kontrollera e-postadressen." };
    case "auth/wrong-password":
      return { top: "Fel lösenord.", passwordErr: "Försök igen." };
    case "auth/too-many-requests":
      return { top: "För många försök. Försök igen senare." };
    default:
      return { top: e?.message ?? "Kunde inte logga in." };
  }
}
