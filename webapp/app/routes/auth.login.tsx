import {
  json,
  redirect,
  type ActionFunctionArgs,
} from "@remix-run/node";
import { Form, useActionData, useNavigation } from "@remix-run/react";
import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { commitToken } from "~/sessions";          // ⬅️ använd helpern
import { API_URL } from "~/env.server";

const LOGIN_URL = `${API_URL}/auth/login`;

type ActionData = { error?: string };

// ─────────────────────────────────────────────────────
//  SERVER: action
// ─────────────────────────────────────────────────────
export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const email = formData.get("email");
  const password = formData.get("password");

  try {
    const res = await fetch(LOGIN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const { message } = await res.json();
      return json<ActionData>(
        { error: message ?? "Inloggningen misslyckades." },
        { status: res.status },
      );
    }

    const { token } = await res.json();

    return redirect("/dashboard", {
      headers: {
        "Set-Cookie": await commitToken(token),  // ❗️ vänta här också
      },
    });
  } catch {
    return json<ActionData>(
      { error: "Något gick fel. Försök igen!" },
      { status: 500 },
    );
  }
}

// ─────────────────────────────────────────────────────
//  CLIENT: React-komponenten
// ─────────────────────────────────────────────────────
export default function LoginPage() {
  const actionData = useActionData<ActionData>();
  const navigation = useNavigation();
  const [darkMode, setDarkMode] = useState(() =>
    typeof window !== "undefined" &&
    window.localStorage.getItem("theme") === "dark",
  );

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    window.localStorage.setItem("theme", darkMode ? "dark" : "light");
  }, [darkMode]);

  const isSubmitting = navigation.state === "submitting";

  return (
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="w-full max-w-md space-y-6 p-6 border rounded-xl shadow-sm bg-card relative">

        {/* Dark-mode-knapp */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="absolute top-4 right-4 p-2 rounded-lg bg-secondary text-secondary-foreground"
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <h1 className="text-2xl font-bold text-center">Logga in</h1>

        {actionData?.error && (
          <p className="text-red-500 text-center">{actionData.error}</p>
        )}

        <Form method="post" className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-sm mb-1">E-post</label>
            <Input id="email" type="email" name="email" required />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm mb-1">Lösenord</label>
            <Input id="password" type="password" name="password" required />
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Loggar in…" : "Logga in"}
          </Button>
        </Form>

        <p className="text-center text-sm text-muted-foreground">
          Har du inget konto?{" "}
          <a href="/auth/register" className="text-primary underline">Skapa ett här</a>
        </p>
      </div>
    </div>
  );
}
