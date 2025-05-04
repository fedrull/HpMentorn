import express from "express";
import { submitProgress } from "../controllers/progress.controller";

const router = express.Router();

router.post("/", submitProgress);

export default router;
