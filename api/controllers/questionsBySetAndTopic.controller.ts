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
    const questionData = await db
      .select({
        questionId: questions.id,
        content: questions.content,
        explanation: questions.explanation,
        difficulty: questions.difficulty,
        type: questions.type,
        passage: questions.passage, // 👈 lägg till passage här!
      })
      .from(questions)
      .innerJoin(questionSetMembers, eq(questions.id, questionSetMembers.question_id))
      .innerJoin(questionSets, eq(questionSetMembers.question_set_id, questionSets.id))
      .innerJoin(questionTopics, eq(questions.id, questionTopics.question_id))
      .innerJoin(topics, eq(questionTopics.topic_id, topics.id))
      .where(
        and(
          eq(sql`LOWER(${questionSets.name})`, setParam.toLowerCase()),
          eq(sql`LOWER(${topics.name})`, topicParam.toLowerCase())
        )
      );

    if (questionData.length === 0) {
      return res.json([]);
    }

    const questionIds = questionData.map((q) => q.questionId);

    const fetchedAnswers = await db
      .select()
      .from(answers)
      .where(inArray(answers.question_id, questionIds));

    const result = questionData.map((question) => {
      const answerOptions = fetchedAnswers
        .filter((a) => a.question_id === question.questionId)
        .map((a) => ({
          id: a.id,
          content: a.content,
          is_correct: a.is_correct,
        }));

      return {
        id: question.questionId,
        content: question.content,
        explanation: question.explanation,
        difficulty: question.difficulty,
        type: question.type,
        passage: question.passage,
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
