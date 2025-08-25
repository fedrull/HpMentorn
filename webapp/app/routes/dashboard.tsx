// app/routes/dashboard.tsx
"use client";

import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "~/lib/firebase";

import Header from "~/components/dashboard/header";
import QuestionSetCard from "~/components/dashboard/questionSetCard";
import RightPanel from "~/components/dashboard/rightPanel";

const API_URL =
  (import.meta as any).env?.VITE_API_URL ?? "http://localhost:3000";

type QuestionSet = {
  id: string;
  name: string;
  title: string;
  description: string;
  progress: number; // 0–1
  prognosis: number; // 0–2
};

type Me = {
  id: string;
  email: string;
  name: string | null;
  role: "user" | "admin";
  isPremium: boolean;
};

export default function Dashboard() {
  const [me, setMe] = useState<Me | null>(null);
  const [questionSets, setQuestionSets] = useState<QuestionSet[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        window.location.href = "/auth/login";
        return;
      }
      try {
        const idToken = await fbUser.getIdToken(); // force fresh token (chanched)

        // 1) Hämta /auth/me
        const rMe = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (!rMe.ok) {
          window.location.href = "/auth/login";
          return;
        }
        const meJson: Me = await rMe.json();
        setMe(meJson);

        // 2) Hämta question sets
        const rSets = await fetch(
          `${API_URL}/question-sets?userId=${meJson.id}`,
          { headers: { Authorization: `Bearer ${idToken}` } }
        );
        if (rSets.ok) {
          const sets: QuestionSet[] = await rSets.json();
          setQuestionSets(sets);
        }
      } catch {
        window.location.href = "/auth/login";
      }
    });

    return () => unsub();
  }, []);

  const name = me?.name ?? me?.email ?? "";

  const quantitative = questionSets.filter((q) =>
    ["XYZ", "KVA", "NOG", "DTK"].includes(q.name)
  );
  const verbal = questionSets.filter((q) =>
    ["ORD", "LÄS", "MEK", "ELF"].includes(q.name)
  );

  return (
    <div className="flex min-h-screen">
      <main className="flex-1 p-6 bg-muted/40">
        <Header name={name} />
        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Kvantitativ del</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {quantitative.map((set) => (
              <QuestionSetCard key={set.id} {...set} />
            ))}
          </div>
        </section>
        <section>
          <h2 className="text-xl font-semibold mb-2">Verbal del</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {verbal.map((set) => (
              <QuestionSetCard key={set.id} {...set} />
            ))}
          </div>
        </section>
      </main>
      <RightPanel />
    </div>
  );
}
