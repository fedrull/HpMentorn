import { Link } from "@remix-run/react";
import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

export default function NavbarPublic() {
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
      <div className="container mx-auto flex items-center justify-between p-4">
        <Link to="/" className="text-lg font-bold text-primary">HP-Mentorn</Link>
        <nav className="flex gap-4 items-center">
          <Link to="/auth/login" className="hover:underline">Logga in</Link>
          <Link to="/auth/register" className="hover:underline">Registrera</Link>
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
