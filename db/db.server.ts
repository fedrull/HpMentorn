import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

const client = postgres({
    host: "localhost",
    port: 5432,
    username: process.env.POSTGRES_USER,
    password: process.env.POSTGRES_PASSWORD,
    database: process.env.POSTGRES_DB,
});


export const db = drizzle(client);