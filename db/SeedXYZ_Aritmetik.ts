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

// 🔁 Sökväg till JSON-filen
const filePath = path.join(__dirname, "../kvantQ/XYZ.aritmetik.50.questions.json");
const fileData = fs.readFileSync(filePath, "utf-8");
const xyzAritmetikQuestions = JSON.parse(fileData);

const seedXYZ = async () => {
  console.log("🚀 Startar seeding för XYZ – Aritmetik");

  const topicId = randomUUID();
  await db.insert(topics).values({ id: topicId, name: "aritmetik" }).catch(() => {});

  const questionSetId = randomUUID();
  await db.insert(questionSets).values({ id: questionSetId, name: "XYZ" }).catch(() => {});

  for (const q of xyzAritmetikQuestions) {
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

  console.log(`✅ ${xyzAritmetikQuestions.length} XYZ/aritmetik-frågor har lagts till!`);
};

if (require.main === module) {
  seedXYZ().then(() => process.exit(0));
}
