// /api/controllers/premium.controller.ts
import { Response } from "express";
import { AuthenticatedRequest } from "../types/auth";
import { db } from "@db/db.server";
import * as schema from "@db/schema";
import { inArray } from "drizzle-orm";

const { questions, answers } = schema;

/**
 * GET /premium/questions
 * Requires:
 *  - server.ts: verifyFirebaseToken + attachUserFromFirebase applied on /premium tree
 *  - middleware/access: requirePremium applied in premium.routes.ts
 */
export const getPremiumQuestions = async (req: AuthenticatedRequest, res: Response) => {
  // req.user is attached by attachUserFromFirebase
  if (!req.user?.isPremium) {
    return res.status(403).json({ error: "Premium only" });
  }

  try {
    // Fetch all questions (adjust with your own filters as needed)
    const questionsData = await db.select().from(questions);
    const questionIds = questionsData.map((q) => q.id);

    // Fetch all answers for those questions (skip query if empty)
    const answersData =
      questionIds.length > 0
        ? await db
            .select()
            .from(answers)
            .where(inArray(answers.question_id, questionIds))
        : [];

    // Build a lookup map question_id -> answers[]
    const answerMap = new Map<string, typeof answers.$inferSelect[]>();
    for (const answer of answersData) {
      if (!answerMap.has(answer.question_id)) {
        answerMap.set(answer.question_id, []);
      }
      answerMap.get(answer.question_id)!.push(answer);
    }

    // Merge questions with their answers, keep only questions that have answers
    const questionsWithAnswers = questionsData
      .map((q) => ({
        ...q,
        answers: answerMap.get(q.id) ?? [],
      }))
      .filter((q) => q.answers.length > 0);

    return res.status(200).json({ questions: questionsWithAnswers });
  } catch (err) {
    console.error("getPremiumQuestions error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
};
