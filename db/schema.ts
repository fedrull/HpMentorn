import { relations } from "drizzle-orm";
import { jsonb } from "drizzle-orm/pg-core";
import {
  pgTable,
  uuid,
  varchar,
  text,
  timestamp,
  integer,
  serial,
  boolean,
} from "drizzle-orm/pg-core";

/* ===================================================
   Bas-tabeller
   =================================================== */

export const passages = pgTable("passages", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  content: text("content"),
  imageUrl: text("image_url"),
  imagePrompt: jsonb("image_prompt"),
});

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 50 }).notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash"), 
  firebaseUid: text("firebase_uid").unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
  isPremium: boolean("is_premium").default(false).notNull(),
  role: text("role").default("user").notNull(),
});

export const questions = pgTable("questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  content: text("content").notNull(),
  explanation: text("explanation"),
  difficulty: integer("difficulty"),
  type: text("type").notNull(),
  passage_id: uuid("passage_id").references(() => passages.id, {
    onDelete: "set null",
  }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const answers = pgTable("answers", {
  id: uuid("id").primaryKey().defaultRandom(),
  question_id: uuid("question_id")
    .notNull()
    .references(() => questions.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  is_correct: boolean("is_correct").notNull(),
});

export const questionSets = pgTable("question_sets", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  type: text("type"),          // "kvant" | "verbal"
  source: text("source"),      // t.ex. "HP 2024-V"
});

export const questionSetMembers = pgTable("question_set_members", {
  id: serial("id").primaryKey(),
  question_id: uuid("question_id")
    .notNull()
    .references(() => questions.id, { onDelete: "cascade" }),
  question_set_id: uuid("question_set_id")
    .notNull()
    .references(() => questionSets.id, { onDelete: "cascade" }),
  pass_number: integer("pass_number"), // LÄS-pass 1, pass 2 … etc.
});

export const topics = pgTable("topics", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
});

export const questionTopics = pgTable("question_topics", {
  id: serial("id").primaryKey(),
  question_id: uuid("question_id")
    .notNull()
    .references(() => questions.id, { onDelete: "cascade" }),
  topic_id: uuid("topic_id")
    .notNull()
    .references(() => topics.id, { onDelete: "cascade" }),
});

export const userProgress = pgTable("user_progress", {
  id: uuid("id").primaryKey().defaultRandom(),
  user_id: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  question_id: uuid("question_id")
    .notNull()
    .references(() => questions.id, { onDelete: "cascade" }),
  selected_answer_id: uuid("selected_answer_id")
    .notNull()
    .references(() => answers.id, { onDelete: "cascade" }),
  answered_correctly: boolean("answered_correctly").notNull(),
  question_set_id: uuid("question_set_id").references(() => questionSets.id, {
    onDelete: "set null",
  }),
  topic_id: uuid("topic_id").references(() => topics.id, {
    onDelete: "set null",
  }),
  attempt_number: integer("attempt_number").default(1).notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

/* ===================================================
   Relation-helpers (Drizzle ORM)
   =================================================== */

export const questionsRelations = relations(questions, ({ one, many }) => ({
  passage: one(passages, {
    fields: [questions.passage_id],
    references: [passages.id],
  }),
  answers: many(answers),
}));

export const answersRelations = relations(answers, ({ one }) => ({
  question: one(questions, {
    fields: [answers.question_id],
    references: [questions.id],
  }),
}));

export const passagesRelations = relations(passages, ({ many }) => ({
  questions: many(questions),
}));
