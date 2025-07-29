import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { eq } from "drizzle-orm";
import { db } from "@db/db.server";
import { users } from "@db/schema";

const router = express.Router();

// LOGIN ENDPOINT
router.post("/", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  try {
    // Hämta användare med isPremium och passwordHash
    const [foundUser] = await db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        passwordHash: users.passwordHash,
        isPremium: users.isPremium, // ✅ hämta premiumstatus
      })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (!foundUser) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    const isPasswordValid = await bcrypt.compare(password, foundUser.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Skapa token med isPremium inkluderat
    const token = jwt.sign(
      {
        id: foundUser.id,
        email: foundUser.email,
        name: foundUser.name,
        isPremium: foundUser.isPremium, // ✅ inkludera i JWT
      },
      process.env.JWT_SECRET || "your_jwt_secret",
      { expiresIn: "1h" }
    );

    res.status(200).json({ token, message: "Login successful!" });
  } catch (error) {
    console.error("Error during login:", error);
    res.status(500).json({ error: "Failed to login user." });
  }
});

export default router;
