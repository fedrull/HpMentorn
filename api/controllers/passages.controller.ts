import { Request, Response } from "express";
import { db } from "@db/db.server";
import * as schema from "@db/schema";
import { eq, inArray } from "drizzle-orm";

const { passages, questions, answers } = schema;

// 🔹 GET /passages/:id/questions
export const getPassageWithQuestions = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    // 1️⃣ Hämta passage med imagePrompt och imageUrl
    const [passage] = await db
      .select({
        id: passages.id,
        title: passages.title,
        content: passages.content,
        imageUrl: passages.imageUrl,         // ✅ inkludera bild-url
        imagePrompt: passages.imagePrompt,   // ✅ inkludera diagram-konfiguration
      })
      .from(passages)
      .where(eq(passages.id, id));

    if (!passage) {
      return res.status(404).json({ message: "Passage not found." });
    }

    // 2️⃣ Hämta frågor för passage
    const questionsForPassage = await db
      .select()
      .from(questions)
      .where(eq(questions.passage_id, id));

    const questionIds = questionsForPassage.map((q) => q.id);

    // 3️⃣ Hämta answers för frågorna
    const answersForQuestions =
      questionIds.length > 0
        ? await db
            .select()
            .from(answers)
            .where(inArray(answers.question_id, questionIds))
        : [];

    // 4️⃣ Koppla ihop frågor och deras svar
    const questionsWithAnswers = questionsForPassage.map((q) => ({
      ...q,
      answers: answersForQuestions.filter((a) => a.question_id === q.id),
    }));

    // 5️⃣ Returnera passage + frågor + svar
    return res.status(200).json({
      ...passage,
      questions: questionsWithAnswers,
    });
  } catch (error) {
    console.error("Error in getPassageWithQuestions:", error);
    return res.status(500).json({ message: "Internal server error" });
  }
};
