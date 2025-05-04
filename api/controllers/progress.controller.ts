import { Request, Response } from "express";
import { db } from "@db/db.server";
import schema from "@db/schema";
import { eq } from "drizzle-orm";
import { randomUUID } from "crypto";

const {
  answers,
  userProgress,
  questions,
  questionSetMembers,
  questionTopics,
} = schema;

export const submitProgress = async (req: Request, res: Response) => {
  const {
    userId,
    questionId,
    selectedAnswerId,
    attemptNumber,
    questionSetId, // optional
    topicId,        // optional
  } = req.body;

  console.log("Mottagen progress:", req.body);

  if (!userId || !questionId || !selectedAnswerId || attemptNumber === undefined) {
    return res.status(400).json({ message: "Missing required fields" });
  }

  try {
    // 1. Kolla om svaret är korrekt
    const [answer] = await db
      .select({ is_correct: answers.is_correct })
      .from(answers)
      .where(eq(answers.id, selectedAnswerId))
      .limit(1);

    if (!answer) {
      return res.status(404).json({ message: "Answer not found." });
    }

    const answeredCorrectly = answer.is_correct;

    // 2. Hämta question_set_id om den saknas
    let finalSetId = questionSetId;
    if (!finalSetId) {
      const setResult = await db
        .select({ question_set_id: questionSetMembers.question_set_id })
        .from(questionSetMembers)
        .where(eq(questionSetMembers.question_id, questionId))
        .limit(1);
      finalSetId = setResult[0]?.question_set_id || null;
    }

    // 3. Hämta topic_id om den saknas
    let finalTopicId = topicId;
    if (!finalTopicId) {
      const topicResult = await db
        .select({ topic_id: questionTopics.topic_id })
        .from(questionTopics)
        .where(eq(questionTopics.question_id, questionId))
        .limit(1);
      finalTopicId = topicResult[0]?.topic_id || null;
    }

    console.log("✅ Sparas progress med:", {
      userId,
      questionId,
      selectedAnswerId,
      answeredCorrectly,
      finalSetId,
      finalTopicId,
    });

    // 4. Spara progress
    await db.insert(userProgress).values({
      id: randomUUID(),
      user_id: userId,
      question_id: questionId,
      selected_answer_id: selectedAnswerId,
      answered_correctly: answeredCorrectly,
      question_set_id: finalSetId,
      topic_id: finalTopicId,
      attempt_number: attemptNumber,
      created_at: new Date(),
    });

    // 5. Hämta förklaring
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
