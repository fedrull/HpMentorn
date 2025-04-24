import { Card } from "~/components/ui/card";
import { Progress } from "~/components/ui/progress";

type Props = {
  name: string;
  title: string;
  description: string;
  progress: number;
  prognosis: number;
};

export default function QuestionSetCard({
  name,
  title,
  description,
  progress,
  prognosis,
}: Props) {
  return (
    <Card className="rounded-xl overflow-hidden shadow-lg hover:scale-105 transition-all duration-300 bg-muted border border-border">
      <div className="p-6">
        <h3 className="text-2xl font-bold text-foreground uppercase tracking-widest text-center">
          {name}
        </h3>
        <p className="text-base text-muted-foreground leading-snug line-clamp-2 mt-4 text-center">
          {description}
        </p>
        <div className="mt-6 text-sm text-muted-foreground text-center">
          <span className="font-medium text-foreground"> Prognos:</span> {prognosis.toFixed(1)}
        </div>
        <Progress value={progress * 100} className="mt-4" />
      </div>
      <div className="p-4 border-t">
        <a
          href={`/categories/${name.toLowerCase()}`}
          className="block text-center text-sm font-semibold text-white bg-blue-600 py-2 rounded hover:bg-blue-700"
        >
          Träna nu
        </a>
      </div>
    </Card>
  );
}
