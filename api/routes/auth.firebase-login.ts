import express from "express";
import { firebaseLoginController } from "../controllers/authController";

const router = express.Router();

// POST /auth/firebase-login
// ✅ Middlewares (verify/attach) sätts i server.ts
router.post("/", firebaseLoginController);

export default router;
