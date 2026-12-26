import { randomBytes } from "node:crypto";
import { pool } from "../db.js";

export const samePhone = (column) =>
  `RIGHT(REGEXP_REPLACE(${column}, '[^0-9]', ''), 10) = RIGHT(?, 10)`;
export const phoneDigits = (phone) => String(phone).replace(/\D/g, "");

export async function createSupportRequest(d) {
  const conn = await pool.getConnection();
  let transactionStarted = false;
  try {
    await conn.beginTransaction();
    transactionStarted = true;

    let customerId;
    if (d.email) {
      const [byEmail] = await conn.execute("SELECT user_id FROM users WHERE email = ?", [d.email]);
      customerId = byEmail[0]?.user_id;
    }
    if (!customerId) {
      const [byPhone] = await conn.execute(
        `SELECT u.user_id FROM users u JOIN customers c ON c.user_id = u.user_id
          WHERE u.phone = ? ORDER BY u.user_id LIMIT 1`,
        [d.phone]
      );
      customerId = byPhone[0]?.user_id;
    }
    if (!customerId) {
      const [user] = await conn.execute(
        "INSERT INTO users (name, phone, email, area_name, city) VALUES (?, ?, ?, ?, ?)",
        [d.name, d.phone, d.email || null, d.area_name || null, d.city || null]
      );
      customerId = user.insertId;
    }

    await conn.execute(
      `INSERT INTO customers (user_id, home_address) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE home_address = COALESCE(VALUES(home_address), home_address)`,
      [customerId, d.home_address || null]
    );

    const [offers] = await conn.execute(
      `SELECT 1
         FROM offers o
         JOIN providers p ON p.user_id = o.provider_id
        WHERE o.provider_id = ? AND o.service_id = ?
          AND p.verification_status = 'approved'`,
      [d.provider_id, d.service_id]
    );
    if (!offers.length) {
      const error = new Error("This provider does not offer the selected service.");
      error.status = 400;
      throw error;
    }

    const trackingId = await newReference(conn);
    const [request] = await conn.execute(
      `INSERT INTO customer_support
         (tracking_id, customer_id, provider_id, service_id, support_type,
          problem_description, pickup_mode, delivery_mode)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        trackingId,
        customerId,
        d.provider_id,
        d.service_id,
        d.support_type || "Repair",
        d.problem_description,
        d.pickup_mode,
        d.delivery_mode,
      ]
    );
    await conn.execute(
      `INSERT INTO status_history (support_id, seq_no, old_status, new_status, remarks)
       VALUES (?, 1, NULL, 'pending', 'Request created')`,
      [request.insertId]
    );

    await conn.commit();
    return { tracking_id: trackingId };
  } catch (error) {
    if (transactionStarted) await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

async function newReference(conn) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const code = [...randomBytes(8)].map((b) => ALPHABET[b % ALPHABET.length]).join("");
    const reference = `FB-${code}`;
    const [taken] = await conn.execute(
      "SELECT 1 FROM customer_support WHERE tracking_id = ?",
      [reference]
    );
    if (!taken.length) return reference;
  }
  throw new Error("Could not generate a unique reference number");
}

export async function getByTracking(trackingId, phone) {
  const [rows] = await pool.execute(
    `SELECT cs.support_id, cs.tracking_id, cs.current_status, cs.support_type,
            cs.problem_description, cs.created_at, cs.pickup_mode, cs.delivery_mode,
            u.name AS customer_name, s.service_name, c.category_name AS category,
            p.business_name, pu.phone AS provider_phone, o.price
       FROM customer_support cs
       JOIN users u       ON u.user_id = cs.customer_id
       JOIN services s    ON s.service_id = cs.service_id
       JOIN categories c  ON c.category_id = s.category_id
       JOIN providers p   ON p.user_id = cs.provider_id
       JOIN users pu      ON pu.user_id = p.user_id
       LEFT JOIN offers o ON o.provider_id = cs.provider_id AND o.service_id = cs.service_id
      WHERE cs.tracking_id = ?
        AND ${samePhone("u.phone")}`,
    [trackingId, phoneDigits(phone)]
  );
  if (!rows[0]) return null;

  const [history] = await pool.execute(
    `SELECT old_status, new_status, remarks, changed_at
       FROM status_history
      WHERE support_id = ?
      ORDER BY seq_no`,
    [rows[0].support_id]
  );
  const [reviews] = await pool.execute(
    "SELECT rating, feedback, created_at FROM reviews WHERE support_id = ?",
    [rows[0].support_id]
  );
  return { ...rows[0], history, review: reviews[0] ?? null };
}

export const NEXT_STATUS = {
  pending: ["accepted", "rejected"],
  accepted: ["in_progress", "rejected"],
  in_progress: ["completed", "rejected"],
  completed: [],
  rejected: [],
};

export async function changeStatus(supportId, status, remarks, providerId) {
  const conn = await pool.getConnection();
  let transactionStarted = false;
  try {
    await conn.beginTransaction();
    transactionStarted = true;
    const [rows] = await conn.execute(
      `SELECT current_status FROM customer_support
        WHERE support_id = ? ${providerId ? "AND provider_id = ?" : ""} FOR UPDATE`,
      providerId ? [supportId, providerId] : [supportId]
    );
    if (!rows[0]) {
      const error = new Error("Repair request not found");
      error.status = 404;
      throw error;
    }

    const oldStatus = rows[0].current_status;
    if (!NEXT_STATUS[oldStatus]?.includes(status)) {
      const allowed = NEXT_STATUS[oldStatus] ?? [];
      const error = new Error(
        allowed.length
          ? `A ${oldStatus.replace("_", " ")} inquiry can only move to: ${allowed.join(", ").replaceAll("_", " ")}.`
          : `This inquiry is ${oldStatus} and can no longer change.`
      );
      error.status = 409;
      throw error;
    }
    const [[sequence]] = await conn.execute(
      "SELECT COALESCE(MAX(seq_no), 0) + 1 AS next_seq FROM status_history WHERE support_id = ?",
      [supportId]
    );
    await conn.execute(
      "UPDATE customer_support SET current_status = ? WHERE support_id = ?",
      [status, supportId]
    );
    await conn.execute(
      `INSERT INTO status_history (support_id, seq_no, old_status, new_status, remarks)
       VALUES (?, ?, ?, ?, ?)`,
      [supportId, sequence.next_seq, oldStatus, status, remarks || null]
    );
    await conn.commit();
  } catch (error) {
    if (transactionStarted) await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}
