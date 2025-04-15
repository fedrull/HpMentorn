export default function RightPanel() {
    return (
      <aside className="w-80 border-l p-4 bg-card hidden xl:block">
        <div className="space-y-4">
          <div className="p-4 border rounded-md">
            <h3 className="font-semibold text-lg">Skaffa Premium</h3>
            <p className="text-sm text-muted-foreground mb-2">
              Lås upp full statistik, AI-hjälp och fler frågor.
            </p>
            <a
              href="/premium"
              className="block bg-primary text-white text-center py-2 rounded-md"
            >
              Uppgradera →
            </a>
          </div>
  
          <div className="p-4 border rounded-md">
            <h4 className="font-semibold mb-1">Normerad Poäng</h4>
            <p className="text-sm">Kvantitativ del: 1.5</p>
            <p className="text-sm">Verbal del: 1.4</p>
          </div>
  
          <div className="p-4 border rounded-md">
            <h4 className="font-semibold mb-1">Mål</h4>
            <p className="text-sm">Nå 1.7 innan provet 19 okt 2025 🎯</p>
          </div>
        </div>
      </aside>
    );
  }
  