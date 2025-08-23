"use client";
import { useState } from "react";
import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "~/lib/firebase";

const API_URL = (import.meta as any).env?.VITE_API_URL ?? "http://localhost:3000";

export default function FirebaseLoginTest() {
  const [me, setMe] = useState<any>(null);
  const [status, setStatus] = useState<string>("");

  const doLogin = async () => {
    setStatus("Opening Google popup…");
    const result = await signInWithPopup(auth, googleProvider);
    const idToken = await result.user.getIdToken();

    setStatus("POST /auth/firebase-login…");
    const r1 = await fetch(`${API_URL}/auth/firebase-login`, {
      method: "POST",
      headers: { Authorization: `Bearer ${idToken}` },
    });
    setStatus(`firebase-login → ${r1.status}`);

    setStatus("GET /auth/me…");
    const r2 = await fetch(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    const meJson = await r2.json();
    setMe(meJson);
    setStatus(`me → ${r2.status}`);
  };

  return (
    <div className="max-w-md mx-auto p-6 space-y-4">
      <h1 className="text-xl font-semibold">Firebase Login Test</h1>
      <button onClick={doLogin} className="px-3 py-2 rounded bg-black text-white">
        Sign in with Google
      </button>
      <p className="text-sm text-muted-foreground">{status}</p>
      <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">
        {JSON.stringify(me, null, 2)}
      </pre>
    </div>
  );
}
