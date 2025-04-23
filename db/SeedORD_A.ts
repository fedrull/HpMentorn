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
const filePath = path.join(__dirname, "../VerbQ/ORD.del/ORD.A.55.total.json");
const fileData = fs.readFileSync(filePath, "utf-8");
const ordAQuestions = JSON.parse(fileData);

const seedORD = async () => {
  console.log("🚀 Startar seeding för ORD – A (ordkunskap)");

  const topicId = randomUUID();
  await db.insert(topics).values({ id: topicId, name: "ordkunskap" }).catch(() => {});

  const questionSetId = randomUUID();
  await db.insert(questionSets).values({ id: questionSetId, name: "ORD" }).catch(() => {});

  for (const q of ordAQuestions) {
    const questionId = randomUUID();
    const now = new Date();

    await db.insert(questions).values({
      id: questionId,
      passage: q.passage ?? null,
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

  console.log(`✅ ${ordAQuestions.length} ORD/ordkunskap-frågor har lagts till!`);
};

if (require.main === module) {
  seedORD().then(() => process.exit(0));
}
