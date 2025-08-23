import { Response } from "express";
import { AuthenticatedRequest } from "../types/auth";

/**
 * GET /auth/me
 * Returns the authenticated user payload from req.user.
 * Requires verifyFirebaseToken + attachUserFromFirebase middleware.
 */
export async function getMeController(req: AuthenticatedRequest, res: Response) {
  if (!req.user) {
    return res.status(401).json({ error: "Not authenticated" });
  }

  return res.json({
    id: req.user.id,
    email: req.user.email,
    name: req.user.name,
    role: req.user.role,
    isPremium: req.user.isPremium,
  });
}
