// app/routes/logout.ts
import { redirect, type ActionFunctionArgs, type LoaderFunctionArgs } from "@remix-run/node";
import { signOut } from "firebase/auth";
import { auth } from "~/lib/firebase";

// POST /logout
export async function action({ request }: ActionFunctionArgs) {
  // Klienten hanterar signOut(auth) — servern behöver bara rensa ev. cookies
  return redirect("/");
}

// GET /logout
export async function loader({ request }: LoaderFunctionArgs) {
  return redirect("/");
}

export const shouldRevalidate = () => false;
