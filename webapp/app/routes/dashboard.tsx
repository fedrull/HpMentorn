// app/routes/dashboard._index.tsx
import { json, redirect } from "@remix-run/node";
import type { LoaderFunctionArgs } from "@remix-run/node";
import { tokenCookie } from "~/sessions";

export async function loader({ request }: LoaderFunctionArgs) {
  const cookieHeader = request.headers.get("Cookie");
  const token = await tokenCookie.parse(cookieHeader);

  if (!token) return redirect("/auth/login");

  return json({ user: "welcome!" });
}

export default function DashboardPage() {
  return (
    <div className="p-10">
      <h1 className="text-2xl font-bold">Välkommen till din Dashboard!</h1>
    </div>
  );
}
