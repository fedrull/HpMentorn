import { LoaderFunctionArgs, json, redirect } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { getSession } from "~/sessions";
import jwt from "jsonwebtoken";
import { useState } from "react";
import { Button } from "~/components/ui/button";
import ChartRenderer from "~/components/ui/ChartRenderer";

const { verify } = jwt;

export async function loader({ request, params }: LoaderFunctionArgs) {
  const { API_URL, JWT_SECRET } = await import("~/env.server");

  const cookieHeader = request.headers.get("Cookie");
  const session = await getSession(cookieHeader);
  const token = session.get("token");

  if (!token) return redirect("/auth/login");

  const decoded = verify(token, JWT_SECRET!) as { id: string };
  const userId = decoded.id;
  const { set, topic } = params;

  // Fetch questions
  const res = await fetch(`${API_URL}/questions/${set}/${topic}`);
  if (!res.ok) throw new Error("Kunde inte hämta frågor");
  const questions = await res.json();

  // Fetch latest attempt
  const attemptRes = await fetch(
    `${API_URL}/progress/attempt?userId=${userId}&set=${set}&topic=${topic}`
  );
  if (!attemptRes.ok) throw new Error("Kunde inte hämta attempt-nummer");
  const { latestAttempt } = await attemptRes.json();
  const nextAttempt = latestAttempt + 1;

  return json({ set, topic, questions, token, userId, attemptNumber: nextAttempt });
}

export default function QuizPage() {
  const { set, topic, questions, token, userId, attemptNumber } =
    useLoaderData<typeof loader>();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const question = questions[currentIndex];
  const passage = question?.passage;

  // 🔍 Loggar första frågan och dess passage
  console.log("🚨 Första frågan:", questions[0]);
  console.log("👉 Första frågans passage:", questions[0]?.passage);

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
      await fetch("http://localhost:3000/progress", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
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

            {/* Visa interaktivt diagram — felsökning aktiv */}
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
