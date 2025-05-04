import { ActionFunctionArgs, json, redirect } from "@remix-run/node";
import { Form, useActionData, useNavigation } from "@remix-run/react";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { useEffect, useState } from "react";
import { tokenCookie } from "~/sessions";
import { Moon, Sun } from "lucide-react";
import { API_URL } from "~/env.server";

const REGISTER_URL = `${API_URL}/auth/register`;

type ActionData = {
  error?: string;
};

// ✅ Server-side registreringshantering
export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const name = formData.get("name");
  const email = formData.get("email");
  const password = formData.get("password");

  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof password !== "string"
  ) {
    return json<ActionData>({ error: "Ogiltig inmatning." }, { status: 400 });
  }

  try {
    const response = await fetch(REGISTER_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return json<ActionData>(
        { error: errorData?.message ?? "Registreringen misslyckades." },
        { status: response.status }
      );
    }

    const { token } = await response.json();

    return redirect("/dashboard", {
      headers: {
        "Set-Cookie": await tokenCookie.serialize(token),
      },
    });
    
  } catch (error) {
    return json<ActionData>(
      { error: "Något gick fel. Försök igen!" },
      { status: 500 }
    );
  }
}

// ✅ Register form
export default function RegisterPage() {
  const actionData = useActionData<ActionData>();
  const navigation = useNavigation();
  const isSubmitting = navigation.state === "submitting";

  const [darkMode, setDarkMode] = useState(() => {
    return (
      typeof window !== "undefined" &&
      window.localStorage.getItem("theme") === "dark"
    );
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
    <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
      <div className="w-full max-w-md space-y-6 p-6 border rounded-xl shadow-sm bg-card relative">
        {/* 🌗 Dark Mode Toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className="absolute top-4 right-4 p-2 rounded-lg bg-secondary text-secondary-foreground"
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <h1 className="text-2xl font-bold text-center">Skapa konto</h1>

        {actionData?.error && (
          <p className="text-red-500 text-center">{actionData.error}</p>
        )}

        <Form method="post" className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm mb-1">
              Namn
            </label>
            <Input type="text" name="name" id="name" required />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm mb-1">
              E-post
            </label>
            <Input type="email" name="email" id="email" required />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm mb-1">
              Lösenord
            </label>
            <Input type="password" name="password" id="password" required />
          </div>

          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Skapar konto..." : "Skapa konto"}
          </Button>
        </Form>

        <p className="text-center text-sm text-muted-foreground">
          Har du redan ett konto?{" "}
          <a href="/auth/login" className="text-primary underline">
            Logga in här
          </a>
        </p>
      </div>
    </div>
  );
}
