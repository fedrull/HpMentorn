import { LoaderFunctionArgs, json } from "@remix-run/node";
import { useLoaderData } from "@remix-run/react";
import { API_URL } from "~/env.server";
// import Sidebar from "~/components/dashboard/Sidebar";
import Header from "~/components/dashboard/Header";
import QuestionSetCard from "~/components/dashboard/questionSetCard";
import RightPanel from "~/components/dashboard/rightPanel";

type QuestionSet = {
  id: string;
  name: string;
  title: string;
  description: string;
  progress: number; // e.g. 0.3
  prognosis: number; // e.g. 1.7
};

export async function loader({ request }: LoaderFunctionArgs) {
  const res = await fetch(`${API_URL}/question-sets`);
  if (!res.ok) throw new Error("Failed to fetch question sets");
  const questionSets: QuestionSet[] = await res.json();
  return json(questionSets);
}

export default function Dashboard() {
  const questionSets = useLoaderData<typeof loader>();

  const quantitative = questionSets.filter((q) =>
    ["XYZ", "KVA", "NOG", "DTK"].includes(q.name)
  );
  const verbal = questionSets.filter((q) =>
    ["ORD", "LÄS", "MEK", "ELF"].includes(q.name)
  );

  return (
    <div className="flex min-h-screen">
      {/* <Sidebar /> */}
      <main className="flex-1 p-6 bg-muted/40">
        <Header />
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
