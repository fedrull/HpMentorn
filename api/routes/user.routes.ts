// /api/routes/user.routes.ts
import express, { Response, NextFunction } from "express";
import { verifyFirebaseToken } from "../middleware/verifyFirebaseToken";
import { attachUserFromFirebase } from "../middleware/attachUserFromFirebase";
import { AuthenticatedRequest } from "../types/auth";
import { db } from "@db/db.server";
import { users } from "@db/schema";
import { eq } from "drizzle-orm";

const router = express.Router();

/**
 * GET /user/profile
 * Protected by Firebase bridge. Returns the authenticated user's payload.
 */
router.get(
  "/profile",
  (req: AuthenticatedRequest, res: Response, next: NextFunction) =>
    verifyFirebaseToken(req, res, next),
  (req: AuthenticatedRequest, res: Response, next: NextFunction) =>
    attachUserFromFirebase(req, res, next),
  (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });
    return res.json({
      message: "Protected route accessed!",
      user: req.user,
    });
  }
);

/**
 * PUT /user/profile
 * Protected by Firebase bridge. Updates name/email of the authenticated user.
 */
router.put(
  "/profile",
  (req: AuthenticatedRequest, res: Response, next: NextFunction) =>
    verifyFirebaseToken(req, res, next),
  (req: AuthenticatedRequest, res: Response, next: NextFunction) =>
    attachUserFromFirebase(req, res, next),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) return res.status(401).json({ error: "Unauthorized" });

    const userId = req.user.id;
    const { name, email } = req.body as { name?: string; email?: string };

    try {
      await db
        .update(users)
        .set({
          ...(name ? { name } : {}),
          ...(email ? { email } : {}),
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));

      return res.json({ message: "Profile updated successfully" });
    } catch (error) {
      console.error("Error updating profile:", error);
      return res.status(500).json({ error: "Failed to update profile" });
    }
  }
);

export default router;
