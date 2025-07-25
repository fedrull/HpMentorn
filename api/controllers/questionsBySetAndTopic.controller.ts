import { Request, Response } from "express";
import { db } from "@db/db.server";
import * as schema from "@db/schema";
import { eq, inArray, sql } from "drizzle-orm";

const {
  questions,
  passages,
  answers,
  questionSetMembers,
  questionSets,
  questionTopics,
  topics,
} = schema;

/**
 * GET /sets/:set/topics/:topic/questions
 * Returns every question that belongs to BOTH
 *   the given question_set AND the given topic.
 * Each item includes its answers and (optionally) a passage object.
 */
export const getQuestionsBySetAndTopic = async (req: Request, res: Response) => {
  // 1. validate params ------------------------------------------------------
  const setParam   = req.params.set;
  const topicParam = req.params.topic;
  if (!setParam || !topicParam) {
    return res.status(400).json({ message: "Missing set or topic parameter." });
  }

  try {
    // 2. resolve set & topic IDs --------------------------------------------
    const setRow = await db
      .select({ id: questionSets.id })
      .from(questionSets)
      .where(eq(sql`LOWER(${questionSets.name})`, setParam.toLowerCase()))
      .limit(1);

    if (setRow.length === 0)
      return res.status(404).json({ message: `Set '${setParam}' not found.` });

    const topicRow = await db
      .select({ id: topics.id })
      .from(topics)
      .where(eq(sql`LOWER(${topics.name})`, topicParam.toLowerCase()))
      .limit(1);

    if (topicRow.length === 0)
      return res.status(404).json({ message: `Topic '${topicParam}' not found.` });

    const setId   = setRow[0].id;
    const topicId = topicRow[0].id;

    // 3. collect question IDs that belong to both links ---------------------
    const setLinks   = await db
      .select({ qid: questionSetMembers.question_id })
      .from(questionSetMembers)
      .where(eq(questionSetMembers.question_set_id, setId));

    const topicLinks = await db
      .select({ qid: questionTopics.question_id })
      .from(questionTopics)
      .where(eq(questionTopics.topic_id, topicId));

    const setIDs   = new Set(setLinks.map((r) => r.qid));
    const commonIds = topicLinks.map((r) => r.qid).filter((id) => setIDs.has(id));

    if (commonIds.length === 0) return res.json([]);

    // 4. fetch questions LEFT-JOIN passages ---------------------------------
    const fetchedQuestions = await db
      .select({
        id:          questions.id,
        content:     questions.content,
        explanation: questions.explanation,
        difficulty:  questions.difficulty,
        type:        questions.type,
        passageId:   questions.passage_id,
        pId:         passages.id,
        pTitle:      passages.title,
        pContent:    passages.content,
        pImg:        passages.imageUrl,
        pPrompt:     passages.imagePrompt,
      })
      .from(questions)
      .leftJoin(passages, eq(questions.passage_id, passages.id))
      .where(inArray(questions.id, commonIds));

    // 5. fetch answers separately -------------------------------------------
    const fetchedAnswers = await db
      .select()
      .from(answers)
      .where(inArray(answers.question_id, commonIds));

    // 6. shape final payload ------------------------------------------------
    const result = fetchedQuestions.map((q) => ({
      id:          q.id,
      content:     q.content,
      explanation: q.explanation,
      difficulty:  q.difficulty,
      type:        q.type,
      topic:       topicParam.toLowerCase(),

      passage: q.pId
        ? {
            id:        q.pId,
            title:     q.pTitle,
            content:   q.pContent,
            imageUrl:  q.pImg,
            imagePrompt: q.pPrompt,
          }
        : null,

      answers: fetchedAnswers
        .filter((a) => a.question_id === q.id)
        .map((a) => ({
          id:         a.id,
          content:    a.content,
          is_correct: a.is_correct,
        })),
    }));

    return res.json(result);
  } catch (err) {
    console.error("getQuestionsBySetAndTopic error:", err);
    return res.status(500).json({ message: "Internal server error" });
  }
};
