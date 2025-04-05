import "dotenv/config";
import { db } from "./db.server";
import {
  questions,
  answers,
  questionSets,
  questionSetMembers,
  topics,
  questionTopics,
} from "./schema";

const clearDatabase = async () => {
  console.log("🧨 Rensar alla relaterade tabeller...");

  await db.delete(questionTopics);
  await db.delete(questionSetMembers);
  await db.delete(answers);
  await db.delete(questions);
  await db.delete(topics);
  await db.delete(questionSets);

  console.log("✅ Databasen är nu helt tom på frågor, svar, ämnen och delprov.");
};

if (require.main === module) {
  clearDatabase().then(() => process.exit(0));
}
