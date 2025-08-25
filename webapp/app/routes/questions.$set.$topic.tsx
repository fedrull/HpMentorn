// app/routes/questions.$set.$topic.tsx
"use client";

import { useEffect, useState } from "react";
import { useParams } from "@remix-run/react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "~/lib/firebase";
import { Button } from "~/components/ui/button";
import ChartRenderer from "~/components/ui/ChartRenderer";

const API_URL =
  (import.meta as any).env?.VITE_API_URL ?? "http://localhost:3000";

type Answer = { id: string; content: string; is_correct: boolean };
type Passage = {
  id: string;
  title: string;
  content: string;
  imageUrl?: string | null;
  imagePrompt?: { chart_config?: any } | null;
};
type Question = {
  id: string;
  content: string;
  explanation?: string;
  answers: Answer[];
  passage?: Passage | null;
};

export default function QuizPage() {
  const { set, topic } = useParams();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [attemptNumber, setAttemptNumber] = useState<number>(1);
  const [userId, setUserId] = useState<string>("");
  const [idToken, setIdToken] = useState<string>("");

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  // Init: auth + ladda data
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) {
        window.location.href = "/auth/login";
        return;
      }
      if (!set || !topic) return;

      try {
        const tok = await fbUser.getIdToken(); //(chanched)
        setIdToken(tok);

        // 1) /auth/me för userId
        const rMe = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${tok}` },
        });
        if (!rMe.ok) {
          window.location.href = "/auth/login";
          return;
        }
        const me = await rMe.json();
        setUserId(me.id);

        // 2) Frågor
        const rQ = await fetch(`${API_URL}/questions/${set}/${topic}`);
        if (rQ.ok) {
          const qs: Question[] = await rQ.json();
          setQuestions(qs);
        }

        // 3) Attempt-nummer
        const rA = await fetch(
          `${API_URL}/progress/attempt?userId=${me.id}&set=${set}&topic=${topic}`,
          { headers: { Authorization: `Bearer ${tok}` } }
        );
        if (rA.ok) {
          const { latestAttempt } = await rA.json();
          setAttemptNumber(Number(latestAttempt ?? 0) + 1);
        }
      } catch {
        window.location.href = "/auth/login";
      }
    });
    return () => unsub();
  }, [set, topic]);

  const question = questions[currentIndex];
  const passage = question?.passage ?? null;

  if (!question) {
    return (
      <div className="max-w-xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold capitalize">
          {topic} ({set})
        </h1>
        <div className="border rounded-lg p-4 bg-card shadow-sm">
          <p className="text-red-500 mt-4">Inga frågor hittades för detta ämne.</p>
          <Button className="mt-4" asChild>
            <a href="/dashboard">Gå tillbaka till dashboard</a>
          </Button>
        </div>
      </div>
    );
  }

  const isCorrect = selected !== null && question.answers[selected].is_correct;

  async function handleAnswer(idx: number) {
    setSelected(idx);
    const selectedAnswerId = question.answers[idx].id;

    try {
      await fetch(`${API_URL}/progress`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(idToken ? { Authorization: `Bearer ${idToken}` } : {}),
        },
        body: JSON.stringify({
          userId,
          questionId: question.id,
          selectedAnswerId,
          attemptNumber,
        }),
      });
    } catch (error) {
      console.error("Kunde inte spara progress:", error);
    }
  }

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold capitalize">
        {topic} ({set})
      </h1>
      <div className="border rounded-lg p-4 bg-card shadow-sm">
        <p className="font-medium">
          Fråga {currentIndex + 1} av {questions.length}
        </p>

        {passage && (
          <div className="mb-4 p-4 rounded bg-muted text-sm text-muted-foreground shadow-inner animate-fade-in">
            <h3 className="font-semibold">{passage.title}</h3>

            {/* Interaktivt diagram */}
            <div className="my-4">
              <ChartRenderer chartConfig={passage.imagePrompt?.chart_config} />
            </div>

            {/* Fallback-bild */}
            {passage.imageUrl && (
              <img
                src={passage.imageUrl}
                alt={passage.title}
                className="rounded my-2"
              />
            )}

            <p className="text-sm">{passage.content}</p>
          </div>
        )}

        <p className="text-lg mt-2 mb-4">{question.content}</p>

        <div className="space-y-2">
          {question.answers.map((answer: any, idx: number) => (
            <button
              key={idx}
              onClick={() => handleAnswer(idx)}
              className={`block w-full text-left px-4 py-2 rounded border hover:bg-muted ${
                selected === idx
                  ? answer.is_correct
                    ? "bg-green-100 border-green-400"
                    : "bg-red-100 border-red-400"
                  : ""
              }`}
              disabled={selected !== null}
            >
              {answer.content}
            </button>
          ))}
        </div>

        {selected !== null && (
          <div className="mt-4">
            <p className="text-sm font-medium">
              {isCorrect ? "✅ Rätt svar!" : "❌ Fel svar"}
            </p>
            <Button
              className="mt-2"
              onClick={() => setShowExplanation(!showExplanation)}
            >
              {showExplanation ? "Dölj förklaring" : "Visa förklaring"}
            </Button>
            {showExplanation && (
              <p className="mt-2 text-muted-foreground text-sm">
                {question.explanation}
              </p>
            )}
          </div>
        )}

        {selected !== null && currentIndex < questions.length - 1 && (
          <Button
            className="mt-6"
            onClick={() => {
              setCurrentIndex(currentIndex + 1);
              setSelected(null);
              setShowExplanation(false);
            }}
          >
            Nästa fråga →
          </Button>
        )}
      </div>
    </div>
  );
}
