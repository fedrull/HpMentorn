import { Request, Response } from "express";
import { db } from "@db/db.server";
import * as schema from "@db/schema";
import { eq } from "drizzle-orm";

const { questionSets, questionSetMembers, userProgress } = schema;

type ProgressRow = {
  question_set_id: string;
  question_id: string;
  answered_correctly: boolean;
};

export const getQuestionSets = async (req: Request, res: Response) => {
  try {
    const userId = req.query.userId as string;

    if (!userId) {
      return res.status(400).json({ message: "Missing userId in query." });
    }

    // 1. Hämta alla delprov
    const sets = await db.select().from(questionSets);

    // 2. Räkna antal frågor per set
    const setQuestionCounts = await db
      .select({
        question_set_id: questionSetMembers.question_set_id,
      })
      .from(questionSetMembers);

    const totalMap = setQuestionCounts.reduce<Record<string, number>>((acc, row) => {
      const id = row.question_set_id;
      acc[id] = (acc[id] || 0) + 1;
      return acc;
    }, {});

    // 3. Hämta användarens progress
    const progressRows = (await db
      .select({
        question_set_id: userProgress.question_set_id,
        question_id: userProgress.question_id,
        answered_correctly: userProgress.answered_correctly,
      })
      .from(userProgress)
      .where(eq(userProgress.user_id, userId))) as ProgressRow[];

    // 4. Gruppera svar per set
    const answeredMap: Record<string, Set<string>> = {};
    const correctMap: Record<string, number> = {};
    const countMap: Record<string, number> = {};

    for (const { question_set_id, question_id, answered_correctly } of progressRows) {
      if (!answeredMap[question_set_id]) {
        answeredMap[question_set_id] = new Set();
        correctMap[question_set_id] = 0;
        countMap[question_set_id] = 0;
      }

      // Count unika besvarade frågor
      if (!answeredMap[question_set_id].has(question_id)) {
        answeredMap[question_set_id].add(question_id);
        countMap[question_set_id]++;
        if (answered_correctly) correctMap[question_set_id]++;
      }
    }

    // 5. Beskrivningar
    const descriptions: Record<string, string> = {
      XYZ: "Blandade mattefrågor.",
      KVA: "Jämförelsefrågor inom matematik.",
      NOG: "Logiska matematiska resonemang.",
      DTK: "Diagram och tabellfrågor.",
      ORD: "Ordförståelse.",
      LÄS: "Läsförståelse på svenska.",
      MEK: "Meningskomplettering.",
      ELF: "Engelsk läsförståelse.",
    };

    // 6. Bygg svaret
    const result = sets.map((set) => {
      const total = totalMap[set.id] || 0;
      const answered = countMap[set.id] || 0;
      const correct = correctMap[set.id] || 0;

      const progress = total > 0 ? answered / total : 0;
      const prognosis = answered > 0 ? (correct / answered) * 2 : 0;

      return {
        id: set.name,
        name: set.name,
        title: `${set.name} – ${descriptions[set.name] || "Delprov"}`,
        description: descriptions[set.name] || "Delprov på högskoleprovet.",
        progress,
        prognosis: Math.round(prognosis * 100) / 100, // runda till två decimaler
        questionCount: total,
      };
    });

    res.json(result);
  } catch (error) {
    console.error("Error in getQuestionSets:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};
