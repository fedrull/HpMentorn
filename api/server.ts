import express from "express";
import bodyParser from "body-parser";
import helmet from "helmet";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";

import loginRoutes from "./routes/auth.login";
import registerRoutes from "./routes/auth.register";
import userRoutes from "./routes/user.routes";
import { registerLimiter, loginLimiter } from "./middleware/rateLimiter";
import premiumRoutes from "./routes/premium.routes";

import questionRoutes from "./routes/questions.routes";
import questionsBySetAndTopicRoutes from "./routes/questionsBySetAndTopic.routes"; // ✅ FIXAT
import questionSetRoutes from "./routes/questionSets.routes";
import questionSetTopicsRoutes from "./routes/questionSetTopics.routes";
import progressRoutes from "./routes/progress.routes";
import passageRoutes from "./routes/passages.routes";



dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// 🛡️ Middleware
app.use(express.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(helmet());
app.use(cookieParser());

// 🌐 CORS
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
}));

// 🔐 Rate Limiting för auth
app.use("/auth/register", registerLimiter);
app.use("/auth/login", loginLimiter);
app.use("/premium", premiumRoutes);

// 🔐 Auth Routes
app.use("/auth/login", loginRoutes);
app.use("/auth/register", registerRoutes);
app.use("/user", userRoutes);

// 🔹 Questions
app.use("/questions", questionRoutes);
app.use("/questions", questionsBySetAndTopicRoutes); // ✅ FIXAD namn
app.use("/passages", passageRoutes); //passages 


// 🔹 Question Sets
app.use("/question-sets", questionSetTopicsRoutes); // Lägg Topics först
app.use("/question-sets", questionSetRoutes);       // Sen Sets

// 🧠 Progress
app.use("/progress", progressRoutes);

// 🧪 Test route
app.get("/status", (req, res) => {
  res.json({ status: "API is running" });
});

// 🏠 Root route
app.get("/", (req, res) => {
  res.send("Welcome to the HP-Mentorn API!");
});

// 🚀 Start server
app.listen(port, () => {
  console.log(`✅ API running at http://localhost:${port}`);
});
