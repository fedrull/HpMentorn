import { Request, Response } from "express";
import { db } from "@db/db.server";
import schema from "@db/schema";
import { eq } from "drizzle-orm";

const { questionSets, questionSetMembers } = schema;

export const getQuestionSets = async (req: Request, res: Response) => {
  try {
    // 1. Hämta alla set
    const sets = await db.select().from(questionSets);

    // 2. Hämta antal frågor per set
    const counts = await db
      .select({
        question_set_id: questionSetMembers.question_set_id,
      })
      .from(questionSetMembers);

    const countMap = counts.reduce<Record<string, number>>((acc, curr) => {
      const id = curr.question_set_id;
      acc[id] = (acc[id] || 0) + 1;
      return acc;
    }, {});

    // 3. Hårdkodade beskrivningar för varje delprov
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

    // 4. Bygg och returnera seten
    const result = sets.map((set) => ({
      id: set.name,
      name: set.name,
      title: `${set.name} – ${descriptions[set.name] || "Delprov"}`,
      description: descriptions[set.name] || "Delprov på högskoleprovet.",
      progress: 0.3, // mockat
      prognosis: 1.4, // mockat
      questionCount: countMap[set.id] || 0,
    }));

    res.json(result);
  } catch (error) {
    console.error("Error in getQuestionSets:", error);
    res.status(500).json({ message: "Internal server error." });
  }
};
