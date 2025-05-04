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

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 50 }).notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const questions = pgTable("questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  passage: text("passage"),
  content: text("content").notNull(),
  explanation: text("explanation"),
  difficulty: integer("difficulty"),
  type: text("type").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const answers = pgTable("answers", {
  id: uuid("id").primaryKey().defaultRandom(), // ✅ ändrat till UUID
  question_id: uuid("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  is_correct: boolean("is_correct").notNull(),
});

export const questionSets = pgTable("question_sets", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  type: text("type"),
  source: text("source"),
});

export const questionSetMembers = pgTable("question_set_members", {
  id: serial("id").primaryKey(),
  question_id: uuid("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  question_set_id: uuid("question_set_id").notNull().references(() => questionSets.id, { onDelete: "cascade" }),
  pass_number: integer("pass_number"),
});

export const topics = pgTable("topics", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
});

export const questionTopics = pgTable("question_topics", {
  id: serial("id").primaryKey(),
  question_id: uuid("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  topic_id: uuid("topic_id").notNull().references(() => topics.id, { onDelete: "cascade" }),
});

export const userProgress = pgTable("user_progress", {
  id: uuid("id").primaryKey().defaultRandom(),

  user_id: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  question_id: uuid("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
  selected_answer_id: uuid("selected_answer_id").notNull().references(() => answers.id, { onDelete: "cascade" }),
  answered_correctly: boolean("answered_correctly").notNull(),

  question_set_id: uuid("question_set_id").references(() => questionSets.id, { onDelete: "set null" }),
  topic_id: uuid("topic_id").references(() => topics.id, { onDelete: "set null" }),

  attempt_number: integer("attempt_number").default(1).notNull(),
  created_at: timestamp("created_at").defaultNow().notNull(),
});

export default {
  users,
  questions,
  answers,
  questionSets,
  questionSetMembers,
  topics,
  questionTopics,
  userProgress,
};
