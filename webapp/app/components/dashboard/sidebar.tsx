import { useState, useEffect } from "react";
import {
  Home,
  ListChecks,
  User,
  BookMarked,
  Sun,
  Moon,
  Menu,
} from "lucide-react";
import { Button } from "~/components/ui/button";

export default function Sidebar() {
  const [darkMode, setDarkMode] = useState(() => {
    return (
      typeof window !== "undefined" &&
      window.localStorage.getItem("theme") === "dark"
    );
  });
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
      window.localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      window.localStorage.setItem("theme", "light");
    }
  }, [darkMode]);

  const items = [
    { icon: Home, label: "Övningar", href: "/dashboard" },
    { icon: ListChecks, label: "Prov", href: "/prov" },
    { icon: User, label: "Profil", href: "/profil" },
    { icon: BookMarked, label: "Referenser", href: "/referenser" },
  ];

  return (
    <aside
      className={`h-screen border-r bg-background p-2 flex flex-col justify-between transition-all duration-300 ${
        isOpen ? "w-48" : "w-16"
      }`}
    >
      <div className="space-y-6">
        {/* Hamburger & Logo */}
        <div className="flex items-center justify-between px-2">
          {isOpen && <h1 className="text-lg font-bold">HP-Mentorn</h1>}
          <button onClick={() => setIsOpen(!isOpen)}>
            <Menu className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="space-y-1">
          {items.map(({ icon: Icon, label, href }) => (
            <a
              key={label}
              href={href}
              className="flex items-center gap-2 text-sm px-2 py-2 rounded hover:bg-muted"
            >
              <Icon className="w-5 h-5" />
              {isOpen && <span>{label}</span>}
            </a>
          ))}
        </nav>
      </div>

      {/* Bottom actions */}
      <div className="space-y-2 px-2">
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="p-2 rounded-lg bg-secondary text-secondary-foreground w-full flex items-center justify-center"
        >
          {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
        </button>
        <a
          href="https://discord.com"
          className="block text-sm text-center bg-primary text-white py-2 rounded-md"
        >
          Gå med i Discord
        </a>
      </div>
    </aside>
  );
}
