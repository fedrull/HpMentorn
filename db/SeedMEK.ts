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
import { eq } from "drizzle-orm";

// Sökväg till MEK-filen
const filePath = path.join(__dirname, "../VerbQ/MEK/mek_top_50_questions.json");
const fileData = fs.readFileSync(filePath, "utf-8");
const mekQuestions = JSON.parse(fileData);

// Undvik dubbletter – återanvänd topic/question_set om det redan finns
async function getOrCreateTopic(name: string): Promise<string> {
  const existing = await db.select().from(topics).where(eq(topics.name, name)).limit(1);
  if (existing.length > 0) return existing[0].id;

  const id = randomUUID();
  await db.insert(topics).values({ id, name });
  return id;
}

async function getOrCreateQuestionSet(name: string): Promise<string> {
  const existing = await db.select().from(questionSets).where(eq(questionSets.name, name)).limit(1);
  if (existing.length > 0) return existing[0].id;

  const id = randomUUID();
  await db.insert(questionSets).values({ id, name });
  return id;
}

const seedMEK = async () => {
  console.log("🚀 Startar seeding för MEK – Meningskomplettering");

  const topicId = await getOrCreateTopic("meningskomplettering");
  const questionSetId = await getOrCreateQuestionSet("MEK");

  for (const q of mekQuestions) {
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

  console.log(`✅ ${mekQuestions.length} MEK/meningskomplettering-frågor har lagts till!`);
};

if (require.main === module) {
  seedMEK().then(() => process.exit(0));
}
