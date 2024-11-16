import { pgTable, PgTable, serial, text, varchar } from "drizzle-orm/pg-core";

export const users = pgTable("users",{
    id: serial("id").primaryKey(),
    username: varchar("username", {length: 50}).notNull(),
    email: text("email").notNull(),
    passwordHash: text("password_hash").notNull()
});