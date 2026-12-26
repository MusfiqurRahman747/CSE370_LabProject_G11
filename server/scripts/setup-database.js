import { readFile } from "node:fs/promises";
import dotenv from "dotenv";
import mysql from "mysql2/promise";

const envFile = process.argv[2];
if (!envFile) {
  console.error("Usage: node scripts/setup-database.js <env file>");
  process.exit(1);
}

const env = dotenv.parse(await readFile(envFile));
if (env.DB_NAME !== "fixbee") {
  console.error("DB_NAME must be fixbee, because the SQL files create that database.");
  process.exit(1);
}

const db = await mysql.createConnection({
  host: env.DB_HOST,
  port: Number(env.DB_PORT || 3306),
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  multipleStatements: true,
  ssl: env.DB_SSL === "true" ? { minVersion: "TLSv1.2", rejectUnauthorized: true } : undefined,
});

try {
  const [[existing]] = await db.query(
    "SELECT COUNT(*) AS total FROM information_schema.tables WHERE table_schema = 'fixbee'"
  );
  if (Number(existing.total) > 0) {
    throw new Error("A fixbee database with tables already exists on this server. Nothing was changed.");
  }

  for (const file of ["setup.sql", "migration_ui.sql", "migration_features.sql", "migration_reviews.sql", "sample_inquiries.sql"]) {
    await db.query(await readFile(new URL(`../sql/${file}`, import.meta.url), "utf8"));
    console.log(`Ran ${file}`);
  }

  const [tables] = await db.query(
    "SELECT table_name AS name FROM information_schema.tables WHERE table_schema = 'fixbee' ORDER BY table_name"
  );
  for (const { name } of tables) {
    const [[row]] = await db.query("SELECT COUNT(*) AS total FROM ??", [`fixbee.${name}`]);
    console.log(`${name}: ${row.total} rows`);
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await db.end();
}
