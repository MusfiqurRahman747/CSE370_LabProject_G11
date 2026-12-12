import { pool } from "../db.js";

export async function createMessage(d) {
  await pool.execute(
    "INSERT INTO contact_messages (name, email, subject, message) VALUES (?, ?, ?, ?)",
    [d.name, d.email, d.subject ?? null, d.message]
  );
}

export async function listMessages() {
  const [rows] = await pool.execute(
    "SELECT message_id, name, email, subject, message, created_at FROM contact_messages ORDER BY created_at DESC, message_id DESC"
  );
  return rows;
}