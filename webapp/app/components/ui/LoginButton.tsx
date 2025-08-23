"use client";

import { signInWithPopup } from "firebase/auth";
import { auth, googleProvider } from "../../lib/firebase";

export default function LoginButton() {
  const handleLogin = async () => {
    const result = await signInWithPopup(auth, googleProvider);
    const token = await result.user.getIdToken();
    console.log("🔥 Firebase ID Token:", token);
  };

  return <button onClick={handleLogin}>Logga in med Google</button>;
}
