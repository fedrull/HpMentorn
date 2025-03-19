import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

// Extend the Request type in Express to include `user`
declare module "express-serve-static-core" {
    interface Request {
        user?: { id: string; email: string };
    }
}

const SECRET_KEY = process.env.JWT_SECRET as string;

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Access denied, no token provided." });
    }

    const token = authHeader.split(" ")[1];

    try {
        // Decode the JWT and attach the user data to the request object
        const decoded = jwt.verify(token, SECRET_KEY) as { id: string; email: string };
        req.user = decoded; 
        next();
    } catch (error) {
        return res.status(403).json({ error: "Invalid or expired token." });
    }
};
