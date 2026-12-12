import { randomBytes } from "node:crypto";
import { pool } from "../db.js";

export async function createSupportRequest(d) {
  const conn = await pool.getConnection();
  let transactionStarted = false;
  try {
    await conn.beginTransaction();
    transactionStarted = true;

    const [existingUsers] = await conn.execute(
      "SELECT user_id FROM users WHERE email = ?",
      [d.email]
    );
    let customerId = existingUsers[0]?.user_id;

    if (!customerId) {
      const [user] = await conn.execute(
        "INSERT INTO users (name, phone, email, area_name, city) VALUES (?, ?, ?, ?, ?)",
        [d.name, d.phone, d.email, d.area_name || null, d.city || null]
      );
      customerId = user.insertId;
    }

    await conn.execute(
      `INSERT INTO customers (user_id, home_address) VALUES (?, ?)
       ON DUPLICATE KEY UPDATE home_address = VALUES(home_address)`,
      [customerId, d.home_address]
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

    const trackingId = `FB-${randomBytes(8).toString("hex").toUpperCase()}`;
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

export async function getByTracking(trackingId) {
  const [rows] = await pool.execute(
    `SELECT cs.support_id, cs.tracking_id, cs.current_status, cs.support_type,
            cs.problem_description, cs.created_at, cs.pickup_mode, cs.delivery_mode,
            u.name AS customer_name, u.phone AS customer_phone,
            s.service_name, p.business_name
       FROM customer_support cs
       JOIN users u ON u.user_id = cs.customer_id
       JOIN services s ON s.service_id = cs.service_id
       JOIN providers p ON p.user_id = cs.provider_id
      WHERE cs.tracking_id = ?`,
    [trackingId]
  );
  if (!rows[0]) return null;

  const [history] = await pool.execute(
    `SELECT old_status, new_status, remarks, changed_at
       FROM status_history
      WHERE support_id = ?
      ORDER BY seq_no`,
    [rows[0].support_id]
  );
  return { ...rows[0], history };
}

export async function changeStatus(supportId, status, remarks) {
  const conn = await pool.getConnection();
  let transactionStarted = false;
  try {
    await conn.beginTransaction();
    transactionStarted = true;
    const [rows] = await conn.execute(
      "SELECT current_status FROM customer_support WHERE support_id = ? FOR UPDATE",
      [supportId]
    );
    if (!rows[0]) {
      const error = new Error("Repair request not found");
      error.status = 404;
      throw error;
    }

    const oldStatus = rows[0].current_status;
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
