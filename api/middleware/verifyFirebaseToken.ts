// api/middleware/verifyFirebaseToken.ts
import type { Response, NextFunction } from "express";
import type { AuthenticatedRequest } from "../types/auth";
import { firebaseAuth } from "../lib/firebaseAdmin";

export async function verifyFirebaseToken(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const h = req.headers.authorization || "";
    const m = h.match(/^Bearer\s+(.+)$/i);
    if (!m) return res.status(401).json({ message: "Missing Bearer token" });

    const idToken = m[1];
    const decoded = await firebaseAuth.verifyIdToken(idToken);

    if (!decoded.email) {
      return res.status(400).json({ message: "Email not present in Firebase token" });
    }

    req.firebaseUser = {
      uid: decoded.uid,
      email: decoded.email,
      name: decoded.name || decoded.email.split("@")[0],
    };

    next();
  } catch (err: any) {
    console.error("verifyFirebaseToken:", err?.code || err?.message || err);
    return res.status(401).json({ message: "Invalid or expired Firebase ID token" });
  }
}
