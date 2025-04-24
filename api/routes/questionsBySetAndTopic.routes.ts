import express from "express";
import { getQuestionsBySetAndTopic } from "../controllers/questionsBySetAndTopic.controller";

const router = express.Router();

// 🔹 GET /questions/:set/:topic
router.get("/:set/:topic", getQuestionsBySetAndTopic);

export default router;
