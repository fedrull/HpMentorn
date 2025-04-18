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
const filePath = path.join(__dirname, "../kvantQ/DTK.Diagram.50.questions.json");
const fileData = fs.readFileSync(filePath, "utf-8");
const dtkDiagramQuestions = JSON.parse(fileData);

const seedDTK = async () => {
  console.log("🚀 Startar seeding för DTK – Diagram");

  const topicId = randomUUID();
  await db.insert(topics).values({ id: topicId, name: "diagram" }).catch(() => {});

  const questionSetId = randomUUID();
  await db.insert(questionSets).values({ id: questionSetId, name: "DTK" }).catch(() => {});

  for (const q of dtkDiagramQuestions) {
    const questionId = randomUUID();
    const now = new Date();

    await db.insert(questions).values({
      id: questionId,
      passage: q.passage ?? null, // ✅ Nytt fält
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

  console.log(`✅ ${dtkDiagramQuestions.length} DTK/diagram-frågor har lagts till!`);
};

if (require.main === module) {
  seedDTK().then(() => process.exit(0));
}
