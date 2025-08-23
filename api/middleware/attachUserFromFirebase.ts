import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types/auth";
import { db } from "@db/db.server";
import * as schema from "@db/schema";
import { eq } from "drizzle-orm";

/**
 * Bridge: efter verifyFirebaseToken —> hämta DB-user och sätt req.user
 */
export async function attachUserFromFirebase(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  const fu = req.firebaseUser;
  if (!fu?.email) {
    return res.status(401).json({ error: "No firebase user in request" });
  }

  const [u] = await db
    .select({
      id: schema.users.id,
      email: schema.users.email,
      name: schema.users.name,
      role: schema.users.role,
      isPremium: schema.users.isPremium,
    })
    .from(schema.users)
    .where(eq(schema.users.email, fu.email))
    .limit(1);

  if (!u) {
    return res.status(401).json({ error: "User not found after Firebase verification" });
  }

  // Casta isPremium till boolean (null -> false)
  req.user = {
    id: u.id,
    email: u.email,
    name: u.name,
    role: u.role,
    isPremium: !!u.isPremium,
  };

  next();
}
