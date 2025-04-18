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
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";

// ✅ Sökväg till JSON-filen
const filePath = path.join(__dirname, "../kvantQ/NOG.aritmetik.50questions.json");
const fileData = fs.readFileSync(filePath, "utf-8");
const nogAritmetikQuestions = JSON.parse(fileData);

const seedNOG = async () => {
  console.log("🚀 Startar seeding för NOG – Aritmetik (med 5 svarsalternativ)");

  // Skapa eller hämta topic
  const topicId = randomUUID();
  await db.insert(topics).values({ id: topicId, name: "aritmetik" }).catch(() => {});

  // Skapa eller hämta question_set
  const questionSetId = randomUUID();
  await db.insert(questionSets).values({ id: questionSetId, name: "NOG" }).catch(() => {});

  for (const q of nogAritmetikQuestions) {
    const questionId = randomUUID();
    const now = new Date();

    await db.insert(questions).values({
      id: questionId,
      content: q.content,
      explanation: q.explanation,
      difficulty: q.difficulty,
      type: q.type,
      createdAt: now,
      updatedAt: now,
    });

    await db.insert(answers).values(
      q.answers.map((a: { content: string; is_correct: boolean }) => ({
        question_id: questionId,
        content: a.content,
        is_correct: a.is_correct,
      }))
    );

    await db.insert(questionTopics).values({
      question_id: questionId,
      topic_id: topicId,
    });

    await db.insert(questionSetMembers).values({
      question_id: questionId,
      question_set_id: questionSetId,
    });
  }

  console.log(`✅ ${nogAritmetikQuestions.length} NOG/aritmetik-frågor har lagts till!`);
};

if (require.main === module) {
  seedNOG().then(() => process.exit(0));
}
