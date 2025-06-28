import { Request, Response } from "express";
import { db } from "@db/db.server";
import * as schema from "@db/schema";
import { eq, and, sql } from "drizzle-orm";
import { randomUUID } from "crypto";

const {
  answers,
  userProgress,
  questions,
  questionSetMembers,
  questionTopics,
  questionSets,
  topics,
} = schema;

// 🔹 POST /progress
export const submitProgress = async (req: Request, res: Response) => {
  const {
    userId,
    questionId,
    selectedAnswerId,
    attemptNumber,
    questionSetId,
    topicId,
  } = req.body;

  console.log("Mottagen progress:", req.body);

  if (!userId || !questionId || !selectedAnswerId) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    // 1. Kontrollera rätt svar
    const [answer] = await db
      .select({ is_correct: answers.is_correct })
      .from(answers)
      .where(eq(answers.id, selectedAnswerId))
      .limit(1);

    if (!answer) {
      return res.status(404).json({ message: "Answer not found." });
    }

    const answeredCorrectly = answer.is_correct;

    // 2. Hämta setId om saknas
    let finalSetId = questionSetId;
    if (!finalSetId) {
      const setResult = await db
        .select({ question_set_id: questionSetMembers.question_set_id })
        .from(questionSetMembers)
        .where(eq(questionSetMembers.question_id, questionId))
        .limit(1);
      finalSetId = setResult[0]?.question_set_id || null;
    }

    // 3. Hämta topicId om saknas
    let finalTopicId = topicId;
    if (!finalTopicId) {
      const topicResult = await db
        .select({ topic_id: questionTopics.topic_id })
        .from(questionTopics)
        .where(eq(questionTopics.question_id, questionId))
        .limit(1);
      finalTopicId = topicResult[0]?.topic_id || null;
    }

    // 4. Hämta attemptNumber om saknas
    let finalAttempt = attemptNumber;
    if (finalAttempt === undefined || finalAttempt === null) {
      const previous = await db
        .select({ attempt_number: userProgress.attempt_number })
        .from(userProgress)
        .where(
          and(
            eq(userProgress.user_id, userId),
            eq(userProgress.question_set_id, finalSetId),
            eq(userProgress.topic_id, finalTopicId)
          )
        );

      const max = previous.reduce(
        (acc: number, row) => (row.attempt_number > acc ? row.attempt_number : acc),
        0
      );

      finalAttempt = max + 1;
    }

    console.log("✅ Sparas progress med:", {
      userId,
      questionId,
      selectedAnswerId,
      answeredCorrectly,
      finalSetId,
      finalTopicId,
      finalAttempt,
    });

    // 5. Spara till databasen
    await db.insert(userProgress).values({
      id: randomUUID(),
      user_id: userId,
      question_id: questionId,
      selected_answer_id: selectedAnswerId,
      answered_correctly: answeredCorrectly,
      question_set_id: finalSetId,
      topic_id: finalTopicId,
      attempt_number: finalAttempt,
      created_at: new Date(),
    });

    // 6. Hämta förklaring
    const [question] = await db
      .select({ explanation: questions.explanation })
      .from(questions)
      .where(eq(questions.id, questionId))
      .limit(1);

    return res.status(200).json({
      correct: answeredCorrectly,
      explanation: question?.explanation || null,
      nextQuestionId: null,
    });
  } catch (error) {
    console.error("Error in submitProgress:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};

// 🔹 GET /progress/attempt
export const getLatestAttempt = async (req: Request, res: Response) => {
  const { userId, set, topic } = req.query;

  if (!userId || !set || !topic) {
    return res.status(400).json({ message: "Missing userId, set or topic." });
  }

  try {
    // 1. Hämta setId
    const [setResult] = await db
      .select({ id: questionSets.id })
      .from(questionSets)
      .where(eq(sql`LOWER(${questionSets.name})`, String(set).toLowerCase()));

    const setId = setResult?.id;
    if (!setId) {
      return res.status(404).json({ message: `Set '${set}' not found.` });
    }

    // 2. Hämta topicId
    const [topicResult] = await db
      .select({ id: topics.id })
      .from(topics)
      .where(eq(sql`LOWER(${topics.name})`, String(topic).toLowerCase()));

    const topicId = topicResult?.id;
    if (!topicId) {
      return res.status(404).json({ message: `Topic '${topic}' not found.` });
    }

    // 3. Hämta max attempt_number
    const rows = await db
      .select({ attempt_number: userProgress.attempt_number })
      .from(userProgress)
      .where(
        and(
          eq(userProgress.user_id, String(userId)),
          eq(userProgress.question_set_id, setId),
          eq(userProgress.topic_id, topicId)
        )
      );

    const maxAttempt = rows.reduce(
      (max: number, row) => (row.attempt_number > max ? row.attempt_number : max),
      0
    );

    return res.json({ latestAttempt: maxAttempt });
  } catch (error) {
    console.error("Error in getLatestAttempt:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
