import { Request, Response } from "express";
import { db } from "@db/db.server";
import schema from "@db/schema";
import { eq, inArray, sql } from "drizzle-orm";

const {
  questionSets,
  questionSetMembers,
  questionTopics,
  topics,
  questions,
  answers,
} = schema;

export const getQuestionsBySetAndTopic = async (req: Request, res: Response) => {
  const setParam = req.params.set;
  const topicParam = req.params.topic;

  try {
    // 1. Hämta delprov-ID (case-insensitive)
    const setResult = await db
      .select()
      .from(questionSets)
      .where(eq(sql`LOWER(${questionSets.name})`, setParam.toLowerCase()));

    if (setResult.length === 0) {
      return res.status(404).json({ message: `Set '${setParam}' not found.` });
    }

    const setId = setResult[0].id;

    // 2. Hämta topic-ID (case-insensitive)
    const topicResult = await db
      .select()
      .from(topics)
      .where(eq(sql`LOWER(${topics.name})`, topicParam.toLowerCase()));

    if (topicResult.length === 0) {
      return res.status(404).json({ message: `Topic '${topicParam}' not found.` });
    }

    const topicId = topicResult[0].id;

    // 3. Hämta fråge-ID:n som finns i båda kopplingarna
    const setLinks = await db
      .select({ question_id: questionSetMembers.question_id })
      .from(questionSetMembers)
      .where(eq(questionSetMembers.question_set_id, setId));

    const topicLinks = await db
      .select({ question_id: questionTopics.question_id })
      .from(questionTopics)
      .where(eq(questionTopics.topic_id, topicId));

    const setQuestionIds = setLinks.map((q) => q.question_id);
    const topicQuestionIds = topicLinks.map((q) => q.question_id);

    const commonIds = setQuestionIds.filter((id) => topicQuestionIds.includes(id));

    if (commonIds.length === 0) {
      return res.json([]);
    }

    // 4. Hämta frågor
    const fetchedQuestions = await db
      .select()
      .from(questions)
      .where(inArray(questions.id, commonIds));

    // 5. Hämta svarsalternativ
    const fetchedAnswers = await db
      .select()
      .from(answers)
      .where(inArray(answers.question_id, commonIds));

    // 6. Baka ihop frågorna med sina svar
    const result = fetchedQuestions.map((question) => {
      const answerOptions = fetchedAnswers
        .filter((a) => a.question_id === question.id)
        .map((a) => ({
          id: a.id,
          content: a.content,
          is_correct: a.is_correct,
        }));

      return {
        id: question.id,
        content: question.content,
        explanation: question.explanation,
        difficulty: question.difficulty,
        type: question.type,
        topic: topicParam.toLowerCase(),
        answers: answerOptions,
      };
    });

    res.json(result);
  } catch (error) {
    console.error("Error in getQuestionsBySetAndTopic:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
