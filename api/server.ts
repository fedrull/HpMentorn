import express from "express";
import bodyParser from "body-parser";
import helmet from "helmet";
import cors from "cors";
import dotenv from "dotenv";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes"; // Import the authentication routes
import userRoutes from "./routes/user.routes"; // User protected routes

dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(helmet());
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(cookieParser());


// Routes
app.use("/auth", authRoutes); // Authentication routes
app.use("/user", userRoutes); // Register protected routes

// Test route
app.get("/status", (req, res) => {
  res.json({ status: "API is running" });
});

// Root route
app.get("/", (req, res) => {
  res.send("Welcome to the HP-Mentorn API!");
});

// Start server
app.listen(port, () => {
  console.log(`API running at http://localhost:${port}`);
});
