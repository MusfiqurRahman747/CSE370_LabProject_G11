import { pool } from "../db.js";
import { offersByProvider } from "./providers.js";

export async function listApplications() {
  const [rows] = await pool.execute(
    `SELECT p.user_id AS provider_id, p.business_name, p.office_address, p.operating_hours,
            p.description, p.verification_status, p.applied_at,
            u.name, u.phone, u.email, u.area_name, u.city
       FROM providers p JOIN users u ON u.user_id = p.user_id
      ORDER BY FIELD(p.verification_status, 'pending', 'approved', 'rejected'), p.applied_at DESC`,
  );
  const offers = await offersByProvider();
  return rows.map((r) => ({ ...r, offers: offers.get(r.provider_id) ?? [] }));
}

export async function setApplicationStatus(providerId, status) {
  const [result] = await pool.execute(
    "UPDATE providers SET verification_status = ? WHERE user_id = ?",
    [status, providerId],
  );
  return result.affectedRows > 0;
}

export async function listAllRequests(f = {}) {
  const where = [];
  const params = [];
  if (f.status) { where.push("cs.current_status = ?"); params.push(f.status); }
  if (f.provider_id) { where.push("cs.provider_id = ?"); params.push(f.provider_id); }
  if (f.q) {
    const like = `%${f.q}%`;
    where.push(`(cs.tracking_id LIKE ? OR cu.name LIKE ? OR cu.phone LIKE ?
                 OR s.service_name LIKE ? OR p.business_name LIKE ?)`);
    params.push(like, like, like, like, like);
  }

  const [rows] = await pool.execute(
    `SELECT cs.support_id, cs.tracking_id, cs.current_status, cs.support_type,
            cs.problem_description, cs.pickup_mode, cs.delivery_mode, cs.created_at,
            cu.name AS customer_name, cu.phone AS customer_phone,
            s.service_name, c.category_name AS category, p.business_name, o.price,
            (SELECT MAX(h.changed_at) FROM status_history h
              WHERE h.support_id = cs.support_id) AS last_updated,
            (SELECT COUNT(*) FROM status_history h
              WHERE h.support_id = cs.support_id) AS update_count
       FROM customer_support cs
       JOIN users cu      ON cu.user_id = cs.customer_id
       JOIN services s    ON s.service_id = cs.service_id
       JOIN categories c  ON c.category_id = s.category_id
       JOIN providers p   ON p.user_id = cs.provider_id
       LEFT JOIN offers o ON o.provider_id = cs.provider_id AND o.service_id = cs.service_id
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY FIELD(cs.current_status, 'pending', 'accepted', 'in_progress', 'completed', 'rejected'),
               cs.created_at DESC, cs.support_id DESC`,
    params,
  );

  const countWhere = where.filter((w) => !w.startsWith("cs.current_status"));
  const countParams = f.status ? params.slice(1) : params;
  const [counts] = await pool.execute(
    `SELECT cs.current_status AS status, COUNT(*) AS total
       FROM customer_support cs
       JOIN users cu    ON cu.user_id = cs.customer_id
       JOIN services s  ON s.service_id = cs.service_id
       JOIN providers p ON p.user_id = cs.provider_id
      ${countWhere.length ? `WHERE ${countWhere.join(" AND ")}` : ""}
      GROUP BY cs.current_status`,
    countParams,
  );

  return {
    inquiries: rows,
    counts: Object.fromEntries(counts.map((r) => [r.status, Number(r.total)])),
  };
}

export async function getRequestHistory(supportId, providerId) {
  const [rows] = await pool.execute(
    `SELECT h.seq_no, h.old_status, h.new_status, h.remarks, h.changed_at
       FROM status_history h
       JOIN customer_support cs ON cs.support_id = h.support_id
      WHERE h.support_id = ? ${providerId ? "AND cs.provider_id = ?" : ""}
      ORDER BY h.seq_no DESC`,
    providerId ? [supportId, providerId] : [supportId],
  );
  return rows;
}
