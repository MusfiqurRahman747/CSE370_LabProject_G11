import { pool } from "../db.js";

export async function listReviews({ rating, limit } = {}) {
  const where = rating ? "WHERE r.rating = ?" : "";
  const params = rating ? [rating] : [];
  const [rows] = await pool.execute(
    `SELECT r.review_id, r.rating, r.feedback, r.created_at,
            u.name AS customer_name, s.service_name, p.business_name, cu.city
       FROM reviews r
       JOIN users u             ON u.user_id = r.user_id
       JOIN customer_support cs ON cs.support_id = r.support_id
       JOIN services s          ON s.service_id = cs.service_id
       JOIN providers p         ON p.user_id = cs.provider_id
       JOIN users cu            ON cu.user_id = cs.customer_id
      ${where}
      ORDER BY r.created_at DESC, r.review_id DESC
      ${limit ? `LIMIT ${Number(limit)}` : ""}`,
    params
  );
  return rows;
}

export async function reviewSummary() {
  const [[totals]] = await pool.execute(
    "SELECT COUNT(*) AS total, ROUND(AVG(rating), 1) AS average FROM reviews"
  );
  const [rows] = await pool.execute(
    "SELECT rating, COUNT(*) AS total FROM reviews GROUP BY rating ORDER BY rating DESC"
  );
  const counts = Object.fromEntries(rows.map((r) => [r.rating, Number(r.total)]));
  return {
    total: Number(totals.total),
    average: totals.average === null ? null : Number(totals.average),
    breakdown: [5, 4, 3, 2, 1].map((stars) => ({ stars, total: counts[stars] ?? 0 })),
  };
}
