// app/routes/auth.register.tsx
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  createUserWithEmailAndPassword,
  updateProfile,
  signInWithPopup,
} from "firebase/auth";
import { auth, googleProvider } from "~/lib/firebase";
import { Moon, Sun, Eye, EyeOff } from "lucide-react";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";

const API_URL = (import.meta as any).env?.VITE_API_URL ?? "http://localhost:3000";

export default function RegisterPage() {
  const redirectTo = useMemo(() => {
    if (typeof window === "undefined") return "/dashboard";
    const url = new URL(window.location.href);
    return url.searchParams.get("redirect") || "/dashboard";
  }, []);

  // form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // ui state
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<string>("");
  const [errorTop, setErrorTop] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);

  // dark mode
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

  function validate(): boolean {
    const errs: typeof fieldErrors = {};
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) errs.email = "Ange en giltig e-postadress.";
    if (!password || password.length < 6) errs.password = "Minst 6 tecken.";
    setFieldErrors(errs);
    if (errs.email) emailRef.current?.focus();
    else if (errs.password) passwordRef.current?.focus();
    return Object.keys(errs).length === 0;
  }

  async function syncBackend(idToken: string) {
    const r1 = await fetch(`${API_URL}/auth/firebase-login`, {
      method: "POST",
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (!r1.ok) throw new Error(`firebase-login: ${r1.status}`);

    // Optional hydrate
    try {
      await fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${idToken}` },
      });
    } catch {}
  }

  // --- email/password create account ---
  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorTop(null);

    if (!validate()) return;

    try {
      setSubmitting(true);
      setStatus("Skapar konto…");

      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (name.trim()) await updateProfile(cred.user, { displayName: name.trim() });

      // Use a fresh token just like login does
      const idToken = await cred.user.getIdToken(true);

      setStatus("Synkar konto…");
      await syncBackend(idToken);

      window.location.href = redirectTo;
    } catch (e: any) {
      setStatus("");
      const { top, emailErr, passwordErr } = mapFirebaseError(e);
      setErrorTop(top);
      setFieldErrors({ email: emailErr, password: passwordErr });
      if (emailErr) emailRef.current?.focus();
      else if (passwordErr) passwordRef.current?.focus();
    } finally {
      setSubmitting(false);
    }
  };

  // --- Google popup (mirror login flow exactly) ---
  const onGooglePopup = async () => {
    try {
      setSubmitting(true);
      setErrorTop(null);
      setStatus("Öppnar Google…");

      const { user } = await signInWithPopup(auth, googleProvider);
      const idToken = await user.getIdToken(true); // force fresh, same as login

      setStatus("Synkar konto…");
      await syncBackend(idToken);

      window.location.href = redirectTo;
    } catch (e: any) {
      setStatus("");
      setErrorTop(mapGenericError(e));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="w-full max-w-md space-y-6 p-6 border rounded-xl shadow-sm bg-card relative">
        {/* Dark-mode toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="absolute top-4 right-4 p-2 rounded-lg bg-secondary text-secondary-foreground"
          aria-label="Växla tema"
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <h1 className="text-2xl font-bold text-center">Skapa konto</h1>

        {/* Google popup (no redirect) */}
        <Button onClick={onGooglePopup} className="w-full" disabled={submitting}>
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

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          <div>
            <label htmlFor="name" className="block text-sm mb-1">
              Namn (valfritt)
            </label>
            <Input id="name" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
          </div>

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
                ref={passwordRef}
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                aria-invalid={!!fieldErrors.password}
                aria-describedby={fieldErrors.password ? "password-error" : "password-hint"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((s) => !s)}
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded hover:opacity-80"
                aria-label={showPassword ? "Dölj lösenord" : "Visa lösenord"}
              >
                {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
              </button>
            </div>
            {fieldErrors.password ? (
              <p id="password-error" className="mt-1 text-xs text-red-600">
                {fieldErrors.password}
              </p>
            ) : (
              <p id="password-hint" className="mt-1 text-xs text-muted-foreground">
                Minst 6 tecken.
              </p>
            )}
          </div>

          <Button type="submit" className="w-full" disabled={submitting}>
            {submitting ? "Skapar konto…" : "Skapa konto"}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Har du redan ett konto?{" "}
          <a href={`/auth/login?email=${encodeURIComponent(email)}`} className="text-primary underline">
            Logga in här
          </a>
        </p>
      </div>
    </div>
  );
}

function mapFirebaseError(e: any): {
  top: string | null;
  emailErr?: string;
  passwordErr?: string;
} {
  const code = (e?.code as string | undefined) || "";
  switch (code) {
    case "auth/email-already-in-use":
      return { top: "E-postadressen används redan. Vill du logga in istället?", emailErr: "Den här e-postadressen är redan registrerad." };
    case "auth/invalid-email":
      return { top: null, emailErr: "Ogiltig e-postadress." };
    case "auth/weak-password":
      return { top: null, passwordErr: "Lösenordet är för svagt (minst 6 tecken)." };
    case "auth/network-request-failed":
      return { top: "Nätverksfel. Försök igen." };
    default:
      return { top: e?.message ?? "Kunde inte skapa konto." };
  }
}

function mapGenericError(e: any): string {
  const code = (e?.code as string | undefined) || "";
  if (code === "auth/popup-closed-by-user") return "Popup-fönstret stängdes.";
  if (code === "auth/cancelled-popup-request") return "Ett annat popup-fönster är redan öppet.";
  if (code === "auth/network-request-failed") return "Nätverksfel. Försök igen.";
  return e?.message ?? "Något gick fel.";
}
