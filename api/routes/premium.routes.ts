// /api/routes/premium.routes.ts
import express from "express";
import { requirePremium } from "../middleware/access";
import { getPremiumQuestions } from "../controllers/premium.controller";

const router = express.Router();

/**
 * GET /premium/questions
 * Protected by Firebase bridge (server.ts) + requirePremium middleware.
 */
router.get("/questions", requirePremium, getPremiumQuestions);

export default router;
