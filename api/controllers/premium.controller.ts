import { Request, Response } from "express";
import { db } from "@db/db.server";
import * as schema from "@db/schema";
import { inArray } from "drizzle-orm";

const { questions, answers } = schema;

interface AuthUser {
  id: string;
  email: string;
  name: string;
  isPremium: boolean;
}

export const getPremiumQuestions = async (req: Request, res: Response) => {
  const user = req.user as AuthUser;

  if (!user?.isPremium) {
    return res.status(403).json({ error: "Premium only" });
  }

  try {
    const questionsData = await db.select().from(questions);

    const questionIds = questionsData.map((q) => q.id);

    const answersData = questionIds.length > 0
      ? await db
          .select()
          .from(answers)
          .where(inArray(answers.question_id, questionIds))
      : [];

    // 👇 Skapa en lookup-tabell så vi slipper filter() flera gånger
    const answerMap = new Map<string, typeof answers.$inferSelect[]>();
    for (const answer of answersData) {
      if (!answerMap.has(answer.question_id)) {
        answerMap.set(answer.question_id, []);
      }
      answerMap.get(answer.question_id)?.push(answer);
    }

    // 👇 Koppla ihop frågor + svar, men ta bara med de som har svar
    const questionsWithAnswers = questionsData
      .map((q) => ({
        ...q,
        answers: answerMap.get(q.id) ?? [],
      }))
      .filter((q) => q.answers.length > 0) // 👈 Endast frågor med svar

    return res.status(200).json({ questions: questionsWithAnswers });
  } catch (err) {
    console.error("getPremiumQuestions error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
