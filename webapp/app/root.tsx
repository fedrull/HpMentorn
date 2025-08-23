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
import { AuthProvider } from "~/lib/useAuth"; // ← NEW

export const links: LinksFunction = () => [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  {
    rel: "preconnect",
    href: "https://fonts.gstatic.com",
    crossOrigin: "anonymous",
  },
  {
    rel: "stylesheet",
    href:
      "https://fonts.googleapis.com/css2?family=Inter:ital,wght@0,14..32,100..900;1,14..32,100..900&display=swap",
  },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const location = useLocation();

  // Routes that should use the dashboard layout spacing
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

      <body className="min-h-screen bg-white text-foreground flex flex-col antialiased">
        {/* Provide auth to nav + page content */}
        <AuthProvider>
          {isDashboard ? <NavbarDashboard /> : <NavbarPublic />}

          <main className={isDashboard ? "flex-grow container mx-auto p-6" : "flex-grow"}>
            {children}
          </main>

          <footer className="p-4 text-center text-sm text-muted-foreground">
            &copy; {new Date().getFullYear()} HP-Mentorn. Alla rättigheter
            reserverade.
          </footer>
        </AuthProvider>

        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  // Keep this as-is; Layout wraps <Outlet /> for you.
  return <Outlet />;
}
