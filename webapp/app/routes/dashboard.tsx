import { LoaderFunctionArgs, json, redirect } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { API_URL, JWT_SECRET } from "~/env.server";
import { getSession } from "~/sessions";
import jwt from "jsonwebtoken";
const { verify } = jwt;

import Header from "~/components/dashboard/header";
import QuestionSetCard from "~/components/dashboard/questionSetCard";
import RightPanel from "~/components/dashboard/rightPanel";

type QuestionSet = {
  id: string;
  name: string;
  title: string;
  description: string;
  progress: number; // 0–1
  prognosis: number; // 0–2
};

export async function loader({ request }: LoaderFunctionArgs) {
  const cookieHeader = request.headers.get("Cookie");
  const session = await getSession(cookieHeader);
  const token = session.get("token");

  if (!token) return redirect("/auth/login");

  const decoded = verify(token, JWT_SECRET!) as { id: string; name: string };
  const userId = decoded.id;
  const name = decoded.name;

  const res = await fetch(`${API_URL}/question-sets?userId=${userId}`);
  if (!res.ok) throw new Error("Failed to fetch question sets");
  const questionSets: QuestionSet[] = await res.json();

  return json({ name, questionSets });
}

export default function Dashboard() {
  const { name, questionSets } = useLoaderData<typeof loader>();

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
