import 'dotenv/config'; 
import { db } from "./db.server";
import { users } from "./schema";

async function seed() {
  await db.insert(users).values({
    username: "testuser",
    email: "test@example.com",
    passwordHash: "hashedpassword",
  });
  console.log("Seeding complete.");
}

seed();
