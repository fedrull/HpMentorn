import express, { Request, Response } from "express";
import { authenticateToken } from "../middleware/authMiddleware";
import { db } from "../../db/db.server";
import { users } from "../../db/schema";
import { eq } from "drizzle-orm";

const router = express.Router();

// ✅ Define a custom request type to include `user`
interface AuthenticatedRequest extends Request {
    user?: {
        id: string;
        email: string;
    };
}

// ✅ Protected route: Get user profile
router.get("/profile", authenticateToken, (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Unauthorized access." });
    }

    res.json({
        message: "Protected route accessed!",
        user: req.user, 
    });
});

// ✅ Protected route: Update user profile
router.put("/profile", authenticateToken, async (req: AuthenticatedRequest, res: Response) => {
    if (!req.user) {
        return res.status(401).json({ error: "Unauthorized access." });
    }

    const userId = req.user.id;
    const { name, email } = req.body;

    try {
        await db.update(users)
            .set({ name, email, updatedAt: new Date() })
            .where(eq(users.id, userId));

        res.json({ message: "Profile updated successfully" });
    } catch (error) {
        console.error("Error updating profile:", error);
        res.status(500).json({ error: "Failed to update profile" });
    }
});

export default router;
