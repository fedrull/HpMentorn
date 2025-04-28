import express from "express";
import { getTopicsForSet } from "../controllers/questionSetTopics.controller"; // ✅

const router = express.Router();

// 🔹 GET /question-sets/:id/topics
router.get("/:id/topics", getTopicsForSet); // ✅

export default router;
