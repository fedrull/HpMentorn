import express from "express"; // Express is used to create API routes
import bcrypt from "bcrypt"; // bcrypt is used to hash and compare passwords
import jwt from "jsonwebtoken"; // JWT is used to generate and verify tokens
import { eq } from "drizzle-orm"; // eq is used to create a "where" query in Drizzle ORM
import { db } from "@db/db.server"; // Import database instance from db.server.ts
import { users } from "@db/schema"; // Import users table from schema.ts

const router = express.Router();

//  LOGIN ENDPOINT (Authenticates user and returns a JWT token)
router.post("/login", async (req, res) => {
    // Extract email and password from request body
    const { email, password } = req.body;

    // Validate that both fields are provided
    if (!email || !password) {
        return res.status(400).json({ error: "Email and password are required." });
    }

    try {
        // Fetch the user from the database where email matches
        const user = await db.select().from(users).where(eq(users.email, email)).limit(1);

        // If no user is found, return an error
        if (user.length === 0) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        const foundUser = user[0]; // Since we get an array, extract the first (and only) user

        // Compare the provided password with the hashed password in the database
        const isPasswordValid = await bcrypt.compare(password, foundUser.passwordHash);
        if (!isPasswordValid) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        // Generate a JWT token for the user
        const token = jwt.sign(
            { id: foundUser.id, email: foundUser.email }, // Payload (data inside the token)
            process.env.JWT_SECRET || "your_jwt_secret", // Secret key for signing the token
            { expiresIn: "1h" } // Token expiration time (1 hour)
        );

        // Send the token back to the client
        res.status(200).json({ token, message: "Login successful!" });
    } catch (error) {
        console.error("Error during login:", error);
        res.status(500).json({ error: "Failed to login user." });
    }
});

// Export the router so it can be imported in `routes/index.ts`
export default router;
