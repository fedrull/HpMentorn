import { Link, Form } from "@remix-run/react";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export default function NavbarPrivate() {
  const [darkMode, setDarkMode] = useState(() => {
    return typeof window !== "undefined" && window.localStorage.getItem("theme") === "dark";
  });

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      window.localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      window.localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  return (
    <header className="bg-card shadow-md">
      <div className="container mx-auto flex items-center justify-between px-4 py-3">
        <Link to="/" className="text-lg font-bold text-primary">HP-Mentorn</Link>
        <nav className="flex gap-4 items-center text-sm">
          <Link to="/dashboard" className="hover:underline">Övningar</Link>
          <Link to="/profil" className="hover:underline">Profil</Link>
          <Form method="post" action="/logout">
            <button className="hover:underline">Logga ut</button>
          </Form>
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded bg-secondary text-secondary-foreground"
          >
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </nav>
      </div>
    </header>
  );
}
