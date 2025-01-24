import express from "express";
import bodyParser from "body-parser";
import bcrypt from "bcrypt";
import helmet from "helmet";
import cors from "cors";
import dotenv from "dotenv";
import { db } from "../db/db.server";
import { users } from "../db/schema";



dotenv.config();

const app = express();
const port = process.env.PORT || 3000;


app.use(bodyParser.json()); 
app.use(helmet()); 
app.use(cors({ origin: "http://localhost:3000", credentials: true}))

// **Testroute: GET /status**
app.get("/status", (req, res) => {
    res.json({ status: "API is running"});
});

// **POST /register**: Skapa en ny användare med hashat lösenord
app.post("/register", async (req, res) => {
    const { name, email, password } = req.body;
  
    if (!name || !email || !password) {
      return res.status(400).json({ error: "Name, email, and password are required." });
    }
  
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
      const newUser = {
        name,
        email,
        passwordHash: hashedPassword,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
  
      await db.insert(users).values(newUser);
      res.status(201).json({ message: "User registered successfully." });
    } catch (error) {
      console.error("Error registering user:", error);
      res.status(500).json({ error: "Failed to register user." });
    }
  });

  // **GET /users**: Hämta alla anvädare (för test och utveckling)
  app.get("/users", async (req, res) => {
    try {
        const allUsers = await db.select().from(users);
        res.json(allUsers);
    } catch (error) {
        console.error("Error fetching users:", error);
        res.status(500).json({ error: "Failed to fetch users"});
    }
  });

  app.listen(port, () => {
    console.log(`API running at http://localhost:${port}`);
  });
  
  app.get("/", (req, res) => {
    res.send("Welcome to the HP-Mentorn API!");
  });
  