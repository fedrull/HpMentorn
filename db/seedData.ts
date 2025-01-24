import "dotenv/config";
import { db } from "./db.server";
import { users } from "./schema";

async function seed() {
  try {
    await db.insert(users).values({
      name: "Viktor Magnusson",
      email: "viktor.magnusson@example.com",
      passwordHash: "viktorhashedpassword",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    console.log("Seeding complete.");
  } catch (error) {
    console.error("Error during seeding:", error);
    process.exit(1);
  }
}

seed();
