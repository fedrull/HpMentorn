import { useState, useEffect } from "react";
import { Link } from "@remix-run/react";
import { Menu, X, Moon, Sun } from "lucide-react"; // Ikoner för meny & dark mode
import { Button } from "~/components/ui/button";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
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
        {/* Logo */}
        <Link to="/" className="text-lg font-bold text-primary">
          HP-Mentorn
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex gap-6">
          <Link to="/auth/login" className="text-black dark:text-white hover:text-gray-800 dark:hover:text-gray-300">Logga in</Link>
          <Link to="/auth/register" className="text-black dark:text-white hover:text-gray-800 dark:hover:text-gray-300">Registrera</Link>
          <button 
            onClick={() => setDarkMode(!darkMode)} 
            className="p-2 rounded-lg bg-secondary text-secondary-foreground">
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </button>
        </nav>

        {/* Hamburger Menu Button (mobil) */}
        <button onClick={() => setIsOpen(!isOpen)} className="md:hidden p-2 rounded-lg">
          {isOpen ? <X className="w-6 h-6 text-primary" /> : <Menu className="w-6 h-6 text-primary" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <nav className="md:hidden bg-card border-t p-4 space-y-4">
          <Link to="/auth/login" className="block text-primary hover:underline" onClick={() => setIsOpen(false)}>Logga in</Link>
          <Link to="/auth/register" className="block text-primary hover:underline" onClick={() => setIsOpen(false)}>Registrera</Link>
          <button 
            onClick={() => setDarkMode(!darkMode)} 
            className="w-full p-2 rounded-lg bg-secondary text-secondary-foreground flex items-center justify-center">
            {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />} 
            <span className="ml-2">{darkMode ? "Ljusläge" : "Mörkt läge"}</span>
          </button>
        </nav>
      )}
    </header>
  );
}
