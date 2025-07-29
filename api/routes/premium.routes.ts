import express from "express";
import { authenticateToken as requireAuth } from "../middleware/authMiddleware";
import { getPremiumQuestions } from "../controllers/premium.controller";

const router = express.Router();

router.get("/questions", requireAuth, getPremiumQuestions);

export default router;
