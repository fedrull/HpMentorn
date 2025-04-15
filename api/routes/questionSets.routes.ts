import express from "express";
import { getQuestionSets } from "../controllers/questionSets.controller"

const router = express.Router();

router.get("/", getQuestionSets);

export default router;
