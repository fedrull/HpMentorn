import { db } from "./db.server";
import { sql } from "drizzle-orm";

const titles = [
  "Klostertext",
  "Smart och rättvis",
  "Tyst revolution",
  "Angkor collapse",
  "Tidal power",
  "Green roofs",
];

async function clearSeededPassages() {
  const quoted = titles.map((t) => `'${t}'`).join(", ");

  await db.execute(sql`
    DELETE FROM answers
    WHERE question_id IN (
      SELECT id FROM questions
      WHERE passage_id IN (
        SELECT id FROM passages
        WHERE title IN (${sql.raw(quoted)})
      )
    )
  `);

  await db.execute(sql`
    DELETE FROM question_topics
    WHERE question_id IN (
      SELECT id FROM questions
      WHERE passage_id IN (
        SELECT id FROM passages
        WHERE title IN (${sql.raw(quoted)})
      )
    )
  `);

  await db.execute(sql`
    DELETE FROM question_set_members
    WHERE question_id IN (
      SELECT id FROM questions
      WHERE passage_id IN (
        SELECT id FROM passages
        WHERE title IN (${sql.raw(quoted)})
      )
    )
  `);

  await db.execute(sql`
    DELETE FROM questions
    WHERE passage_id IN (
      SELECT id FROM passages
      WHERE title IN (${sql.raw(quoted)})
    )
  `);

  await db.execute(sql`
    DELETE FROM passages
    WHERE title IN (${sql.raw(quoted)})
  `);

  console.log("🧹 Rensade seedade passages + allt kopplat");
}

clearSeededPassages();
