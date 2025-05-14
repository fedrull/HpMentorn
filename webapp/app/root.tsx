import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
} from "@remix-run/react";
import type { LinksFunction } from "@remix-run/node";
import "./tailwind.css";

import NavbarPublic from "~/components/layout/navbarPublic";
import NavbarDashboard from "~/components/layout/navbarDashboard";

export const links: LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href: "https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  /** ⏩ Dashboard‑vägar som ska ha container + padding */
  const isDashboard = ["/dashboard", "/categories", "/questions"].some((path) =>
    location.pathname.startsWith(path)
  );

  return (
    <html lang="sv" className="h-full">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>

      {/* 🟢 bg-white för att matcha nav‑baren och marknadssektionerna */}
      <body className="min-h-screen bg-white text-foreground flex flex-col antialiased">
        {/* 🔄 Välj navbar beroende på route */}
        {isDashboard ? <NavbarDashboard /> : <NavbarPublic />}

        {/* 🌍 Main‑innehåll */}
        <main
          className={
            isDashboard
              ? "flex-grow container mx-auto p-6"
              : "flex-grow" /* marketing‑sidor (full bredd) */
          }
        >
          {children}
        </main>

        {/* 📌 FOOTER */}
        <footer className="p-4 text-center text-sm text-muted-foreground">
          &copy; {new Date().getFullYear()} HP‑Mentorn. Alla rättigheter
          reserverade.
        </footer>

        {/* Remix scripts */}
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  return <Outlet />;
}
