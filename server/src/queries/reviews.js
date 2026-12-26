import { pool } from "../db.js";
import { phoneDigits, samePhone } from "./support.js";

export async function listReviews({ rating, limit, provider_id } = {}) {
  const where = [];
  const params = [];
  if (rating) { where.push("r.rating = ?"); params.push(rating); }
  if (provider_id) { where.push("cs.provider_id = ?"); params.push(provider_id); }
  const [rows] = await pool.execute(
    `SELECT r.review_id, r.rating, r.feedback, r.created_at,
            u.name AS customer_name, s.service_name, p.business_name, cu.city
       FROM reviews r
       JOIN users u             ON u.user_id = r.user_id
       JOIN customer_support cs ON cs.support_id = r.support_id
       JOIN services s          ON s.service_id = cs.service_id
       JOIN providers p         ON p.user_id = cs.provider_id
       JOIN users cu            ON cu.user_id = cs.customer_id
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY r.created_at DESC, r.review_id DESC
      ${limit ? `LIMIT ${Number(limit)}` : ""}`,
    params
  );
  return rows;
}

export async function reviewSummary({ provider_id } = {}) {
  const from = `FROM reviews r JOIN customer_support cs ON cs.support_id = r.support_id
      ${provider_id ? "WHERE cs.provider_id = ?" : ""}`;
  const params = provider_id ? [provider_id] : [];
  const [[totals]] = await pool.execute(
    `SELECT COUNT(*) AS total, ROUND(AVG(r.rating), 1) AS average ${from}`,
    params
  );
  const [rows] = await pool.execute(
    `SELECT r.rating, COUNT(*) AS total ${from} GROUP BY r.rating ORDER BY r.rating DESC`,
    params
  );
  const counts = Object.fromEntries(rows.map((r) => [r.rating, Number(r.total)]));
  return {
    total: Number(totals.total),
    average: totals.average === null ? null : Number(totals.average),
    breakdown: [5, 4, 3, 2, 1].map((stars) => ({ stars, total: counts[stars] ?? 0 })),
  };
}

export async function createReview({ tracking_id, phone, rating, feedback }) {
  const conn = await pool.getConnection();
  let transactionStarted = false;
  try {
    await conn.beginTransaction();
    transactionStarted = true;
    // Locking the inquiry stops two submissions from both passing the "already reviewed" check.
    const [rows] = await conn.execute(
      `SELECT cs.support_id, cs.customer_id, cs.current_status
         FROM customer_support cs
         JOIN users u ON u.user_id = cs.customer_id
        WHERE cs.tracking_id = ? AND ${samePhone("u.phone")}
        FOR UPDATE`,
      [tracking_id, phoneDigits(phone)]
    );
    const inquiry = rows[0];
    if (!inquiry) throw reviewError(404, "No inquiry matches this reference number and phone number");
    if (inquiry.current_status !== "completed") {
      throw reviewError(409, "You can leave a review once the repair is completed.");
    }

    const [existing] = await conn.execute("SELECT 1 FROM reviews WHERE support_id = ?", [inquiry.support_id]);
    if (existing.length) throw reviewError(409, "This repair already has a review.");

    await conn.execute(
      "INSERT INTO reviews (user_id, support_id, rating, feedback) VALUES (?, ?, ?, ?)",
      [inquiry.customer_id, inquiry.support_id, rating, feedback]
    );
    await conn.commit();
  } catch (error) {
    if (transactionStarted) await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

function reviewError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
}
