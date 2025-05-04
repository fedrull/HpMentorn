import express from "express";
import { getQuestionsBySetAndTopic } from "../controllers/questionsBySetAndTopic.controller";

const router = express.Router();

router.get("/:set/:topic", getQuestionsBySetAndTopic);

export default router;
