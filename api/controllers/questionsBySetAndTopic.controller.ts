import { Request, Response } from "express";
import { db } from "@db/db.server";
import schema from "@db/schema";
import { eq, and, inArray, sql } from "drizzle-orm";

const {
  questions,
  questionSetMembers,
  questionSets,
  questionTopics,
  topics,
  answers,
} = schema;

export const getQuestionsBySetAndTopic = async (req: Request, res: Response) => {
  if (!req.params.set || !req.params.topic) {
    return res.status(400).json({ message: "Missing set or topic parameter." });
  }

  const setParam = req.params.set;
  const topicParam = req.params.topic;

  try {
    const setResult = await db
      .select()
      .from(questionSets)
      .where(eq(sql`LOWER(${questionSets.name})`, setParam.toLowerCase()));

    if (setResult.length === 0) {
      return res.status(404).json({ message: `Set '${setParam}' not found.` });
    }

    const setId = setResult[0].id;

    const topicResult = await db
      .select()
      .from(topics)
      .where(eq(sql`LOWER(${topics.name})`, topicParam.toLowerCase()));

    if (topicResult.length === 0) {
      return res.status(404).json({ message: `Topic '${topicParam}' not found.` });
    }

    const topicId = topicResult[0].id;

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

    const fetchedQuestions = await db
      .select()
      .from(questions)
      .where(inArray(questions.id, commonIds));

    const fetchedAnswers = await db
      .select()
      .from(answers)
      .where(inArray(answers.question_id, commonIds));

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
        passage: question.passage || null,
        answers: answerOptions,
      };
    });

    res.json(result);
  } catch (error) {
    console.error("Error in getQuestionsBySetAndTopic:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
