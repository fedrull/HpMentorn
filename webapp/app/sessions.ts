import { createCookie } from "@remix-run/node";

export const tokenCookie = createCookie("token", {
  httpOnly: true,
  path: "/",
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production",
  maxAge: 60 * 60 * 24 * 7, // 7 dagar
});

/*─────────────────────────────────────────────
  Läsa token ur inkommande Cookie-header
─────────────────────────────────────────────*/
export async function getSession(cookieHeader: string | null) {
  const token = await tokenCookie.parse(cookieHeader);
  return {
    /** `session.get("token")` ⇒ sträng | undefined */
    get: (key: string) => (key === "token" ? token : undefined),
  };
}

/*─────────────────────────────────────────────
  Sätta respektive ta bort token
─────────────────────────────────────────────*/
export async function commitToken(token: string) {
  return tokenCookie.serialize(token);             // maxAge från cookien
}

export async function destroyToken() {
  return tokenCookie.serialize("", { maxAge: 0 }); // radera direkt
}
