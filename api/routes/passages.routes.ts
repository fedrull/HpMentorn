import express from "express";
import { getPassageWithQuestions } from "../controllers/passages.controller";

const router = express.Router();

router.get("/:id/questions", getPassageWithQuestions);

export default router;
