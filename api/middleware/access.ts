import { Response, NextFunction } from "express";
import { AuthenticatedRequest } from "../types/auth";

export function requirePremium(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!req.user?.isPremium) return res.status(403).json({ error: "Premium only" });
  next();
}

export function requireRole(role: "admin") {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (req.user?.role !== role) return res.status(403).json({ error: "Forbidden" });
    next();
  };
}
