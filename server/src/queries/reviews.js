import { pool } from "../db.js";

export async function listReviews() {
  const [rows] = await pool.execute(
    `SELECT r.review_id, r.rating, r.feedback, r.created_at,
            u.name AS customer_name, s.service_name, p.business_name
       FROM reviews r
       JOIN users u            ON u.user_id = r.user_id
       JOIN customer_support cs ON cs.support_id = r.support_id
       JOIN services s         ON s.service_id = cs.service_id
       JOIN providers p        ON p.user_id = cs.provider_id
      ORDER BY r.created_at DESC, r.review_id DESC
      LIMIT 12`
  );
  return rows;
}