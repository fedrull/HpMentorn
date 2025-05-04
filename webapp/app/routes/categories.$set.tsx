import { LoaderFunctionArgs, json, redirect } from "@remix-run/node";
import { useLoaderData, Link } from "@remix-run/react";
import { API_URL, JWT_SECRET } from "~/env.server";
import { getSession } from "~/sessions";
import jwt from "jsonwebtoken";
const { verify } = jwt;

import { Card } from "~/components/ui/card";
import { Progress } from "~/components/ui/progress";

type Topic = {
  id: string;
  name: string;
  questionCount: number;
  progress: number; // 0–1
};

export async function loader({ request, params }: LoaderFunctionArgs) {
  const cookieHeader = request.headers.get("Cookie");
  const session = await getSession(cookieHeader);
  const token = session.get("token");

  if (!token) return redirect("/auth/login");

  const decoded = verify(token, JWT_SECRET!) as { id: string };
  const userId = decoded.id;

  const questionSet = params.set;
  if (!questionSet) throw new Error("Delprov saknas i URL.");

  const res = await fetch(
    `${API_URL}/question-sets/${questionSet}/topics?userId=${userId}`
  );
  if (!res.ok) throw new Error("Kunde inte hämta ämnen");

  const topics: Topic[] = await res.json();
  return json({ questionSet, topics });
}

export default function CategoriesSetPage() {
  const { questionSet, topics } = useLoaderData<typeof loader>();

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
            <p className="text-sm text-muted-foreground">{topic.questionCount} frågor</p>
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
