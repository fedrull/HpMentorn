// app/routes/questions.$set.$topic.tsx
import { LoaderFunctionArgs, json, redirect } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { API_URL } from "~/env.server";
import { getSession } from "~/sessions"; // Importera session-helper
import { useState } from "react";
import { Button } from "~/components/ui/button";

export async function loader({ request, params }: LoaderFunctionArgs) {
  const cookieHeader = request.headers.get("Cookie");
  const session = await getSession(cookieHeader);

  // Kontrollera om användaren är inloggad
  if (!session.get("token")) {
    return redirect("/auth/login"); // Om inte inloggad, skicka till login
  }

  const { set, topic } = params;

  const res = await fetch(`${API_URL}/questions/${set}/${topic}`);
  if (!res.ok) throw new Error("Kunde inte hämta frågor");

  const questions = await res.json();
  return json({ set, topic, questions });
}

export default function QuizPage() {
  const { set, topic, questions } = useLoaderData<typeof loader>();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);

  const question = questions[currentIndex];

  if (!question) {
    return (
      <div className="max-w-xl mx-auto space-y-6">
        <h1 className="text-2xl font-bold capitalize">{topic} ({set})</h1>
        <div className="border rounded-lg p-4 bg-card shadow-sm">
          <p className="text-red-500 mt-4">Inga frågor hittades för detta ämne. 🛠️</p>
          <Button className="mt-4" asChild>
            <a href="/dashboard" className="text-center">Gå tillbaka till dashboard</a>
          </Button>
        </div>
      </div>
    );
  }

  const isCorrect = selected !== null && question.answers[selected].is_correct;

  return (
    <div className="max-w-xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold capitalize">{topic} ({set})</h1>
      <div className="border rounded-lg p-4 bg-card shadow-sm">
        <p className="font-medium">Fråga {currentIndex + 1} av {questions.length}</p>

        {/* 📝 Visa passage om det finns */}
        {question.passage && (
          <div className="mb-4 p-4 rounded bg-muted text-sm text-muted-foreground shadow-inner animate-fade-in">
            <p>{question.passage}</p>
          </div>
        )}

        {/* Själva frågan */}
        <p className="text-lg mt-2 mb-4">{question.content}</p>

        <div className="space-y-2">
          {question.answers.map((answer: any, idx: number) => (
            <button
              key={idx}
              onClick={() => setSelected(idx)}
              className={`block w-full text-left px-4 py-2 rounded border hover:bg-muted ${
                selected === idx
                  ? answer.is_correct
                    ? "bg-green-100 border-green-400"
                    : "bg-red-100 border-red-400"
                  : ""
              }`}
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
            <Button className="mt-2" onClick={() => setShowExplanation(!showExplanation)}>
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
          <Button className="mt-6" onClick={() => {
            setCurrentIndex(currentIndex + 1);
            setSelected(null);
            setShowExplanation(false);
          }}>
            Nästa fråga →
          </Button>
        )}
      </div>
    </div>
  );
}
