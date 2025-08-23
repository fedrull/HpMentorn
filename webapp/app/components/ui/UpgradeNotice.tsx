// app/components/ui/UpgradeNotice.tsx
"use client";

import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Button } from "~/components/ui/button";

export default function UpgradeNotice() {
  return (
    <Card className="border-dashed">
      <CardHeader>
        <CardTitle>Premium krävs</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <p className="text-sm text-muted-foreground">
          Den här övningen ingår i Premium. Uppgradera för att låsa upp alla frågor och förklaringar.
        </p>
        <Button asChild>
          <a href="/premium">Uppgradera till Premium</a>
        </Button>
      </CardContent>
    </Card>
  );
}
