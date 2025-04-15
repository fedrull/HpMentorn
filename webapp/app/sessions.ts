import { createCookie } from "@remix-run/node";

// Skapar en säker cookie för att lagra JWT-token
export const tokenCookie = createCookie("token", {
  httpOnly: true,
  path: "/",
  sameSite: "lax",
  secure: process.env.NODE_ENV === "production", // endast Secure i prod
  maxAge: 60 * 60 * 24 * 7, // 7 dagar
});

// Gör så att vi kan använda .get("token") från request.headers
export async function getSession(cookieHeader: string | null) {
  const token = await tokenCookie.parse(cookieHeader);
  return {
    get: (key: string) => (key === "token" ? token : undefined),
  };
}
