import { Request, Response } from "express";
import { db } from "@db/db.server";
import * as schema from "@db/schema";
import { inArray } from "drizzle-orm";

const {
  questions,
  answers,
} = schema;

export const getQuestions = async (req: Request, res: Response) => {
  try {
    // 1. Hämta alla frågor
    const fetchedQuestions = await db.select().from(questions);

    if (fetchedQuestions.length === 0) {
      return res.status(200).json([]);
    }

    // 2. Hämta alla svar som hör till dessa frågor
    const questionIds = fetchedQuestions.map((q) => q.id);

    const fetchedAnswers = await db
      .select()
      .from(answers)
      .where(inArray(answers.question_id, questionIds));

    // 3. Slå ihop frågorna med sina svar
    const result = fetchedQuestions.map((question) => {
      const answerOptions = fetchedAnswers
        .filter((a) => a.question_id === question.id)
        .map((a) => ({
          id: a.id,
          content: a.content,
        }));

      return {
        id: question.id,
        content: question.content,
        explanation: question.explanation,
        difficulty: question.difficulty,
        type: question.type,
        answers: answerOptions,
      };
    });

    res.json(result);
  } catch (error) {
    console.error("Error in getQuestions:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};
