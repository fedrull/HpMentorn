import { Request, Response } from "express";
import { db } from "@db/db.server";
import schema from "@db/schema";
import { eq, inArray, sql } from "drizzle-orm";

const {
  questionSets,
  questionSetMembers,
  questions,
  topics,
  questionTopics,
} = schema;

export const getTopicsForSet = async (req: Request, res: Response) => {
  const setId = req.params.id;

  try {
    // 1. Hämta set-ID (case-insensitive matchning)
    const set = await db
      .select()
      .from(questionSets)
      .where(eq(sql`LOWER(${questionSets.name})`, setId.toLowerCase()));

    if (set.length === 0) {
      return res.status(404).json({ message: `Question set '${setId}' not found.` });
    }

    const questionSetId = set[0].id;

    // 2. Hämta fråge-ID:n kopplade till detta set
    const setLinks = await db
      .select({ question_id: questionSetMembers.question_id })
      .from(questionSetMembers)
      .where(eq(questionSetMembers.question_set_id, questionSetId));

    const questionIds = setLinks.map((link) => link.question_id);

    if (questionIds.length === 0) {
      return res.json([]);
    }

    // 3. Hämta topic-kopplingar för dessa frågor
    const topicLinks = await db
      .select({
        topic_id: questionTopics.topic_id,
        question_id: questionTopics.question_id,
      })
      .from(questionTopics)
      .where(inArray(questionTopics.question_id, questionIds));

    // 4. Räkna antal frågor per topic
    const topicCountMap = topicLinks.reduce<Record<string, number>>((acc, curr) => {
      acc[curr.topic_id] = (acc[curr.topic_id] || 0) + 1;
      return acc;
    }, {});

    const topicIds = Object.keys(topicCountMap);

    // 5. Hämta topic-namn
    const topicData = await db
      .select()
      .from(topics)
      .where(inArray(topics.id, topicIds));

    // 6. Returnera resultatet
    const result = topicData.map((topic) => ({
      id: topic.id,
      name: topic.name,
      questionCount: topicCountMap[topic.id] || 0,
      progress: 0.3, // mockad progress
    }));

    res.json(result);
  } catch (error) {
    console.error("Error in getTopicsForSet:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};
