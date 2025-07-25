import { db } from "./db.server";
import {
  passages,
  questions,
  answers,
  questionTopics,
  questionSetMembers,
  questionSets,
  topics,
} from "./schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

type SeedData = {
  passages: {
    id: string; // "auto"
    title: string;
    content: string;
    image_url: string | null;
    image_prompt?: Record<string, any> | null;

  }[];
  questions: {
    passage_id: string | null;
    content: string;
    explanation: string;
    difficulty: number;
    type: string;
    topic?: string;
    question_set?: string;
    answers: {
      content: string;
      is_correct: boolean;
    }[];
  }[];
};

export async function insertData(data: SeedData) {
  // 1️⃣ Skapa alla passages, spara i en lista
  const passageIds: string[] = [];

  for (const p of data.passages) {
    const newId = randomUUID();
    passageIds.push(newId);

    await db.insert(passages).values({
      id: newId,
      title: p.title,
      content: p.content,
      imageUrl: p.image_url,
      imagePrompt: p.image_prompt,
    });
  }

  // 2️⃣ Insert questions kopplade till rätt passage i ordning
  for (let i = 0; i < data.questions.length; i++) {
    const q = data.questions[i];
    const questionId = randomUUID();

    let realPassageId = null;
    if (q.passage_id === "auto" && passageIds.length > 0) {
      // Fördela jämnt baserat på index
      const passageIndex = Math.floor(i * passageIds.length / data.questions.length);
      realPassageId = passageIds[passageIndex];
    }

    await db.insert(questions).values({
      id: questionId,
      content: q.content,
      explanation: q.explanation,
      difficulty: q.difficulty,
      type: q.type,
      passage_id: realPassageId,
    });

    for (const a of q.answers) {
      await db.insert(answers).values({
        id: randomUUID(),
        question_id: questionId,
        content: a.content,
        is_correct: a.is_correct,
      });
    }

    // Koppla topic
    if (q.topic) {
      let [topicRow] = await db
        .select()
        .from(topics)
        .where(eq(topics.name, q.topic));

      if (!topicRow) {
        const newTopic = { id: randomUUID(), name: q.topic };
        await db.insert(topics).values(newTopic);
        topicRow = newTopic;
      }

      await db.insert(questionTopics).values({
        question_id: questionId,
        topic_id: topicRow.id,
      });
    }

    // Koppla question_set
    if (q.question_set) {
      let [setRow] = await db
        .select()
        .from(questionSets)
        .where(eq(questionSets.name, q.question_set));

      if (!setRow) {
        const newSet = {
          id: randomUUID(),
          name: q.question_set,
          type: "verbal",
          source: "seed",
        };
        await db.insert(questionSets).values(newSet);
        setRow = newSet;
      }

      await db.insert(questionSetMembers).values({
        question_id: questionId,
        question_set_id: setRow.id,
      });
    }
  }

  console.log("✅ Seeding completed successfully");
}
