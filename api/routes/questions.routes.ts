import express from "express";
import { getQuestions } from "../controllers/questions.controller";

const router = express.Router();

// 🔹 GET /questions → Hämta alla frågor med svarsalternativ
router.get("/", getQuestions);

export default router;
