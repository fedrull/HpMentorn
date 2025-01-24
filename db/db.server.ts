import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import dotenv from "dotenv";
dotenv.config({ path: "/Users/felix/HpMentorn/.env" });


const client = postgres({
    host: process.env.POSTGRES_HOST || "127.0.0.1",
    port: Number(process.env.POSTGRES_PORT) || 5432,
    user: process.env.POSTGRES_USER, // Fix: use 'user' instead of 'username'
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
});


export const db = drizzle(client);
