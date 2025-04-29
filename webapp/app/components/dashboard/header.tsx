type Props = {
  name: string;
};

export default function Header({ name }: Props) {
  return (
    <header className="mb-6">
      <h2 className="text-2xl font-bold">Välkommen, {name} 👋</h2>
      <p className="text-muted-foreground text-sm">
        Vad vill du plugga idag?
      </p>
    </header>
  );
}
