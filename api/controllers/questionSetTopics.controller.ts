import { Request, Response } from "express";
import { db } from "@db/db.server";
import * as schema from "@db/schema";
import { eq, inArray, sql } from "drizzle-orm";

const {
  questionSets,
  questionSetMembers,
  questionTopics,
  topics,
  userProgress,
} = schema;

type ProgressRow = {
  topic_id: string;
  question_id: string;
  answered_correctly: boolean;
};

export const getTopicsForSet = async (req: Request, res: Response) => {
  const setId = req.params.id;
  const userId = req.query.userId as string;

  if (!userId) {
    return res.status(400).json({ message: "Missing userId in query." });
  }

  try {
    // 1. Hämta set-ID
    const setResult = await db
      .select()
      .from(questionSets)
      .where(eq(sql`LOWER(${questionSets.name})`, setId.toLowerCase()));

    if (setResult.length === 0) {
      return res.status(404).json({ message: `Question set '${setId}' not found.` });
    }

    const questionSetId = setResult[0].id;

    // 2. Hämta alla frågor som tillhör detta set
    const setLinks = await db
      .select({ question_id: questionSetMembers.question_id })
      .from(questionSetMembers)
      .where(eq(questionSetMembers.question_set_id, questionSetId));

    const questionIds = setLinks.map((q) => q.question_id);
    if (questionIds.length === 0) return res.json([]);

    // 3. Hämta topics kopplade till frågorna
    const topicLinks = await db
      .select({
        topic_id: questionTopics.topic_id,
        question_id: questionTopics.question_id,
      })
      .from(questionTopics)
      .where(inArray(questionTopics.question_id, questionIds));

    const topicCountMap = topicLinks.reduce<Record<string, number>>((acc, row) => {
      acc[row.topic_id] = (acc[row.topic_id] || 0) + 1;
      return acc;
    }, {});

    const topicIds = Object.keys(topicCountMap);

    // 4. Hämta user_progress (för detta set och dessa frågor)
    const userAnswers = await db
      .select({
        topic_id: userProgress.topic_id,
        question_id: userProgress.question_id,
        answered_correctly: userProgress.answered_correctly,
      })
      .from(userProgress)
      .where(eq(userProgress.user_id, userId)) as ProgressRow[];

    // 🔍 DEBUG
    console.log("🔍 User answers:", userAnswers);
    console.log("✅ questionIds (från set):", questionIds);

    // 5. Gruppera progress & rätta svar per topic
    const answeredMap: Record<string, Set<string>> = {};
    const correctMap: Record<string, number> = {};

    for (const row of userAnswers) {
      if (
        row.topic_id &&
        questionIds.map(String).includes(String(row.question_id))
      ) {
        if (!answeredMap[row.topic_id]) {
          answeredMap[row.topic_id] = new Set();
          correctMap[row.topic_id] = 0;
        }

        if (!answeredMap[row.topic_id].has(row.question_id)) {
          answeredMap[row.topic_id].add(row.question_id);
          if (row.answered_correctly) correctMap[row.topic_id]++;
        }
      }
    }

    // 6. Hämta topic-info
    const topicData = await db
      .select()
      .from(topics)
      .where(inArray(topics.id, topicIds));

    // 7. Returnera data per topic
    const result = topicData.map((topic) => {
      const total = topicCountMap[topic.id] || 0;
      const answered = answeredMap[topic.id]?.size || 0;
      const correct = correctMap[topic.id] || 0;

      const progress = total > 0 ? answered / total : 0;
      const prognosis = answered > 0 ? (correct / answered) * 2 : 0;

      return {
        id: topic.id,
        name: topic.name,
        questionCount: total,
        progress: Math.round(progress * 100) / 100,
        prognosis: Math.round(prognosis * 100) / 100,
      };
    });

    res.json(result);
  } catch (error) {
    console.error("Error in getTopicsForSet:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
