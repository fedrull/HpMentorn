import fs from "fs/promises";
import path from "path";
import { insertData } from "./seedUtils";

async function seed() {
  const file = path.join(__dirname, "seed-data", "ELF.3.St.json");
  const raw = await fs.readFile(file, "utf-8");
  const data = JSON.parse(raw);
  await insertData(data);

  console.log("✅ Seed completed");
}

seed();
