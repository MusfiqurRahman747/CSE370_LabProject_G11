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

export async function listAllRequests() {
  const [rows] = await pool.execute(
    `SELECT cs.support_id, cs.tracking_id, cs.current_status, cs.support_type,
            cs.problem_description, cs.created_at,
            cu.name AS customer_name, cu.phone AS customer_phone,
            s.service_name, p.business_name
       FROM customer_support cs
       JOIN users cu    ON cu.user_id = cs.customer_id
       JOIN services s  ON s.service_id = cs.service_id
       JOIN providers p ON p.user_id = cs.provider_id
      ORDER BY cs.created_at DESC, cs.support_id DESC`,
  );
  return rows;
}
