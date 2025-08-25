// app/routes/categories.$set.tsx
"use client";

import { useEffect, useState } from "react";
import { Link, useParams } from "@remix-run/react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "~/lib/firebase";

import { Card } from "~/components/ui/card";
import { Progress } from "~/components/ui/progress";

const API_URL =
  (import.meta as any).env?.VITE_API_URL ?? "http://localhost:3000";

type Topic = {
  id: string;
  name: string;
  questionCount: number;
  progress: number; // 0–1
};

type Me = {
  id: string;
  email: string;
  name: string | null;
  role: "user" | "admin";
  isPremium: boolean;
};

export default function CategoriesSetPage() {
  const { set: questionSet } = useParams();
  const [topics, setTopics] = useState<Topic[]>([]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        window.location.href = "/auth/login";
        return;
      }
      if (!questionSet) {
        window.location.href = "/dashboard";
        return;
      }

      try {
        const idToken = await fbUser.getIdToken(); // force fresh (chanched)

        // 1) Hämta /auth/me för userId
        const rMe = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${idToken}` },
        });
        if (!rMe.ok) {
          window.location.href = "/auth/login";
          return;
        }
        const me: Me = await rMe.json();

        // 2) Hämta topics för set (med userId som tidigare)
        const r = await fetch(
          `${API_URL}/question-sets/${questionSet}/topics?userId=${me.id}`,
          { headers: { Authorization: `Bearer ${idToken}` } }
        );
        if (r.ok) {
          const data: Topic[] = await r.json();
          setTopics(data);
        }
      } catch {
        window.location.href = "/auth/login";
      }
    });

    return () => unsub();
  }, [questionSet]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold capitalize">Träna på {questionSet}</h1>
      <p className="text-muted-foreground">
        Välj ett ämne att öva på inom {questionSet}.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {topics.map((topic) => (
          <Card key={topic.id} className="p-4 space-y-2">
            <h3 className="font-semibold text-lg capitalize">{topic.name}</h3>
            <p className="text-sm text-muted-foreground">
              {topic.questionCount} frågor
            </p>
            <Progress value={topic.progress * 100} />
            <Link
              to={`/questions/${questionSet}/${topic.name.toLowerCase()}`}
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              Träna nu →
            </Link>
          </Card>
        ))}
      </div>
    </div>
  );
}
