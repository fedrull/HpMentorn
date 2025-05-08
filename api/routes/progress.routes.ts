import express from "express";
import { submitProgress, getLatestAttempt } from "../controllers/progress.controller";

const router = express.Router();

router.post("/", submitProgress);
router.get("/attempt", getLatestAttempt); 

export default router;
