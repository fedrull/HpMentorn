import express from "express";
import { getMeController } from "../controllers/userController";

const router = express.Router();

// GET /auth/me
// ✅ Middlewares (verify/attach) sätts i server.ts
router.get("/", getMeController);

export default router;
