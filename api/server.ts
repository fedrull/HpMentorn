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
import questionRoutes from "./routes/questions.routes";
import questionSetRoutes from "./routes/questionSets.routes";
import questionSetTopicsRoutes from "./routes/questionSetTopics.routes";
import questionsBySetAndTopicRoutes from "./routes/questionsBySetAndTopic.routes";


dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// 🛡️ Middleware
app.use(express.json()); // Tillåter JSON i request body
app.use(bodyParser.urlencoded({ extended: true })); // Tillåter form-data (HTML forms)
app.use(helmet()); // Skyddar mot vanliga webbsårbarheter

// 🔐 Rate Limiting för auth-routes
app.use("/auth/register", registerLimiter); // Max 10 per minut
app.use("/auth/login", loginLimiter); // Max 10 per minut
app.use("/questions", questionRoutes); // <-- Klar!
app.use("/question-sets", questionSetRoutes);
app.use("/question-sets", questionSetTopicsRoutes);
app.use("/questions", questionsBySetAndTopicRoutes);

// 🌐 CORS – tillåt frontend från Remix (port 5173 t.ex.)
app.use(
  cors({
    origin: "http://localhost:5173", // Justera om din frontend ligger på en annan port
    credentials: true,
  }),
);

app.use(cookieParser());

// 🔐 Routes
app.use("/auth/login", loginRoutes);
app.use("/auth/register", registerRoutes);
app.use("/user", userRoutes);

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
