import "dotenv/config";
import { db } from "./db.server";
import {
  questions,
  answers,
  questionTopics,
  questionSetMembers,
  questionSets,
  topics,
} from "./schema";
import { eq, and, inArray } from "drizzle-orm";

const clearDTKDiagram = async () => {
  console.log("🧨 Rensar DTK/diagram-frågor...");

  // Hämta topic-id för "diagram"
  const [diagramTopic] = await db.select().from(topics).where(eq(topics.name, "diagram"));
  const topicId = diagramTopic?.id;

  // Hämta question_set-id för "DTK"
  const [dtkSet] = await db.select().from(questionSets).where(eq(questionSets.name, "DTK"));
  const questionSetId = dtkSet?.id;

  if (!topicId || !questionSetId) {
    console.log("❌ Kunde inte hitta topic 'diagram' eller question_set 'DTK'");
    return;
  }

  // Hämta frågornas id
  const questionIds = await db
    .select({ id: questions.id })
    .from(questions)
    .innerJoin(questionSetMembers, eq(questions.id, questionSetMembers.question_id))
    .innerJoin(questionTopics, eq(questions.id, questionTopics.question_id))
    .where(
      and(
        eq(questionSetMembers.question_set_id, questionSetId),
        eq(questionTopics.topic_id, topicId)
      )
    );

  const ids = questionIds.map((q) => q.id);

  if (ids.length === 0) {
    console.log("🚫 Inga frågor att radera.");
    return;
  }

  // Radera kopplingar och själva frågorna
  await db.delete(questionTopics).where(inArray(questionTopics.question_id, ids));
  await db.delete(questionSetMembers).where(inArray(questionSetMembers.question_id, ids));
  await db.delete(answers).where(inArray(answers.question_id, ids));
  await db.delete(questions).where(inArray(questions.id, ids));

  console.log(`✅ Raderade ${ids.length} DTK/diagram-frågor.`);
};

if (require.main === module) {
  clearDTKDiagram().then(() => process.exit(0));
}
