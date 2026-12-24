import { pool } from "../db.js";

export async function getStats() {
  const [[row]] = await pool.execute(
    `SELECT
       (SELECT COUNT(*) FROM providers WHERE verification_status = 'approved') AS shops,
       (SELECT COUNT(DISTINCT u.city) FROM providers p JOIN users u ON u.user_id = p.user_id
         WHERE p.verification_status = 'approved') AS cities,
       (SELECT COUNT(*) FROM services) AS services,
       (SELECT COUNT(*) FROM categories) AS categories,
       (SELECT COUNT(*) FROM customer_support WHERE current_status = 'completed') AS completed_repairs,
       (SELECT ROUND(AVG(rating), 1) FROM reviews) AS average_rating,
       (SELECT COUNT(*) FROM reviews) AS reviews`
  );
  return Object.fromEntries(Object.entries(row).map(([k, v]) => [k, v === null ? null : Number(v)]));
}
