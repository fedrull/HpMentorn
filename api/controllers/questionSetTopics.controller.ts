import { Request, Response } from "express";
import { db } from "@db/db.server";
import schema from "@db/schema";
import { eq, inArray, sql } from "drizzle-orm";

const {
  questionSets,
  questionSetMembers,
  questionTopics,
  topics,
} = schema;

export const getTopicsForSet = async (req: Request, res: Response) => {
  const { id } = req.params;

  try {
    // 1. Hämta det valda setet baserat på NAME (case-insensitive)
    const setResult = await db
      .select()
      .from(questionSets)
      .where(eq(sql`LOWER(${questionSets.name})`, id.toLowerCase()));

    if (setResult.length === 0) {
      return res.status(404).json({ message: `Question set '${id}' not found.` });
    }

    const questionSetId = setResult[0].id;

    // 2. Hämta alla frågor som tillhör detta set
    const setLinks = await db
      .select({ question_id: questionSetMembers.question_id })
      .from(questionSetMembers)
      .where(eq(questionSetMembers.question_set_id, questionSetId));

    const questionIds = setLinks.map((q) => q.question_id);

    if (questionIds.length === 0) {
      return res.json([]);
    }

    // 3. Hämta alla topic-kopplingar för dessa frågor
    const topicLinks = await db
      .select({
        topic_id: questionTopics.topic_id,
        question_id: questionTopics.question_id,
      })
      .from(questionTopics)
      .where(inArray(questionTopics.question_id, questionIds));

    // 4. Räkna hur många frågor som tillhör varje topic
    const topicCountMap = topicLinks.reduce<Record<string, number>>((acc, curr) => {
      acc[curr.topic_id] = (acc[curr.topic_id] || 0) + 1;
      return acc;
    }, {});

    const topicIds = Object.keys(topicCountMap);

    if (topicIds.length === 0) {
      return res.json([]);
    }

    // 5. Hämta topic-namn och info baserat på topicIds
    const topicData = await db
      .select()
      .from(topics)
      .where(inArray(topics.id, topicIds));

    // 6. Returnera en clean lista
    const result = topicData.map((topic) => ({
      id: topic.id,
      name: topic.name,
      questionCount: topicCountMap[topic.id] || 0,
      progress: 0.3, // mockat progress för nu
    }));

    res.json(result);
  } catch (error) {
    console.error("Error in getTopicsForSet:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
