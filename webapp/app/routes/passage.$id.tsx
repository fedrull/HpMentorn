/* ------------------------------------------------------------------ */
/*  passage.$id.tsx  –  show one reading passage + its questions      */
/* ------------------------------------------------------------------ */

import React, { useState } from "react";
import { json, redirect } from "@remix-run/node";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { tokenCookie } from "~/sessions";

import { Card } from "~/components/ui/card";
import { Button } from "~/components/ui/button";
import { cn } from "~/lib/utils";
import ChartRenderer from "~/components/ui/ChartRenderer";

/* ---------- small helper types (enough to satisfy TS) ------------- */
type Answer = { id: string; content: string; is_correct: boolean };
type Question = { id: string; content: string; answers: Answer[] };
type ImagePrompt = {
  chart_config?: any;
  [key: string]: any;
};
type PassagePayload = {
  id: string;
  title: string;
  content: string;
  imageUrl: string | null;
  imagePrompt?: ImagePrompt;
  questions: Question[];
};

/* ----------------------  LOADER  ---------------------------------- */
export async function loader({ params, request }: LoaderFunctionArgs) {
  const token = await tokenCookie.parse(request.headers.get("Cookie"));
  if (!token) throw redirect("/auth/login");

  const { id } = params;
  const apiRes = await fetch(
    `http://localhost:3000/api/passages/${id}/questions`,
    { headers: { Authorization: `Bearer ${token}` } }
  );

  if (!apiRes.ok)
    throw new Response("Failed to load passage", { status: apiRes.status });

  const data: PassagePayload = await apiRes.json();

  return json(data);
}

/* ----------------------  COMPONENT  ------------------------------- */
export default function PassagePage() {
  const passage = useLoaderData<typeof loader>();

  console.log("💬 passage", passage);

  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSelect = (qId: string, aId: string) =>
    setAnswers(prev => ({ ...prev, [qId]: aId }));

  const handleFinish = () => setSubmitted(true);

  return (
    <div className="space-y-8">
      {/* ----------- passage header ------------ */}
      <Card className="prose max-w-none p-6">
        <h2>{passage.title}</h2>

        {/* ⬇️ Visa interaktivt diagram om chart_config finns */}
        {passage.imagePrompt?.chart_config && (
          <div className="my-4">
            <ChartRenderer chartConfig={passage.imagePrompt.chart_config} />
          </div>
        )}

        {/* ⬇️ Visa fallback-bild om den finns */}
        {passage.imageUrl && (
          <img
            src={passage.imageUrl}
            alt={passage.title}
            className="my-4 rounded-xl"
          />
        )}

        <p>{passage.content}</p>
      </Card>

      {/* ----------- questions ----------------- */}
      {passage.questions.map(q => {
        const picked = answers[q.id];
        return (
          <Card key={q.id} className="p-6 space-y-4">
            <p className="font-medium">{q.content}</p>

            {q.answers.map(a => {
              const isPicked = picked === a.id;
              const showCorrect = submitted && a.is_correct;
              const wrongPick = submitted && isPicked && !a.is_correct;

              return (
                <button
                  key={a.id}
                  disabled={submitted}
                  onClick={() => handleSelect(q.id, a.id)}
                  className={cn(
                    "w-full text-left rounded-lg border px-4 py-2 transition",
                    isPicked && "border-primary",
                    showCorrect && "bg-green-100 border-green-600",
                    wrongPick && "bg-red-100 border-red-600"
                  )}
                >
                  {a.content}
                </button>
              );
            })}

            {submitted && (
              <p className="text-sm italic">
                Correct answer:{" "}
                {q.answers.find(a => a.is_correct)?.content ?? "-"}
              </p>
            )}
          </Card>
        );
      })}

      <Button
        onClick={handleFinish}
        disabled={
          submitted || passage.questions.some(q => !answers[q.id])
        }
        className="w-full"
      >
        {submitted ? "Completed" : "Submit answers"}
      </Button>
    </div>
  );
}
