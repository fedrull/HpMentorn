import ChartRenderer from "~/components/ui/ChartRenderer";
import { Card } from "~/components/ui/card";

export default function ChartTestPage() {
  const chartConfig = {
    type: "pie",
    data: {
      labels: ["Streaming", "Sociala medier", "Webb", "Spel", "Övrigt"],
      datasets: [{ data: [40, 25, 15, 10, 10] }],
    },
    options: {},
  };

  return (
    <div className="p-6 space-y-4">
      <Card className="p-6 space-y-2">
        <h1 className="text-xl font-bold">Chart Test med Recharts</h1>
        <p className="text-muted-foreground">
          Testar live GPT <code>chart_config</code> rendering.
        </p>
      </Card>

      <ChartRenderer chartConfig={chartConfig} />
    </div>
  );
}
