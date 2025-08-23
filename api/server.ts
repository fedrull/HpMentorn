// api/server.ts
import express from "express";
import bodyParser from "body-parser";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import dotenv from "dotenv";

// ✅ Ladda .env som ligger i API-mappen (api/.env)
dotenv.config({ path: path.resolve(__dirname, ".env") });

// Firebase bridge middlewares
import { verifyFirebaseToken } from "./middleware/verifyFirebaseToken";
import { attachUserFromFirebase } from "./middleware/attachUserFromFirebase";

// Routes
import firebaseLoginRoute from "./routes/auth.firebase-login";
import authMeRoute from "./routes/auth.me";
import userRoutes from "./routes/user.routes";
import premiumRoutes from "./routes/premium.routes";
import questionRoutes from "./routes/questions.routes";
import questionsBySetAndTopicRoutes from "./routes/questionsBySetAndTopic.routes";
import questionSetRoutes from "./routes/questionSets.routes";
import questionSetTopicsRoutes from "./routes/questionSetTopics.routes";
import progressRoutes from "./routes/progress.routes";
import passageRoutes from "./routes/passages.routes";

const app = express();
const port = process.env.PORT || 3000;
const corsOrigin = process.env.CORS_ORIGIN ?? "http://localhost:5173";

/* ----------------------------- Global middleware ---------------------------- */
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(helmet());
app.use(cookieParser());

/* ------------------------------------ CORS --------------------------------- */
app.use(
  cors({
    origin: corsOrigin,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    exposedHeaders: ["Set-Cookie"],
  })
);
// Preflight
app.options("*", cors());

/* ---------------------------------- Auth ----------------------------------- */
// Kräver giltigt Firebase-ID-token + mappad DB-user

app.use(
  "/auth/firebase-login",
  verifyFirebaseToken,      // ✅ bara verifiera token
  firebaseLoginRoute
);

app.use(
  "/auth/me",
  verifyFirebaseToken,
  attachUserFromFirebase,
  authMeRoute
);

// Skydda /user-trädet (rekommenderas)
app.use("/user", verifyFirebaseToken, attachUserFromFirebase, userRoutes);

/* ------------------------------- Protected APIs ----------------------------- */
// Premium routes kräver Firebase-identitet + DB-user
app.use("/premium", verifyFirebaseToken, attachUserFromFirebase, premiumRoutes);

/* --------------------------------- Content --------------------------------- */
app.use("/questions", questionRoutes);
app.use("/questions", questionsBySetAndTopicRoutes);
app.use("/passages", passageRoutes);

// Question Sets
app.use("/question-sets", questionSetTopicsRoutes);
app.use("/question-sets", questionSetRoutes);

// Progress
app.use("/progress", progressRoutes);

/* --------------------------------- Health ---------------------------------- */
app.get("/status", (_req, res) => {
  res.json({ status: "API is running" });
});

app.get("/", (_req, res) => {
  res.send("Welcome to the HP-Mentorn API!");
});

/* --------------------------------- Server ---------------------------------- */
app.listen(port, () => {
  console.log(`✅ API running at http://localhost:${port} (CORS: ${corsOrigin})`);
});
