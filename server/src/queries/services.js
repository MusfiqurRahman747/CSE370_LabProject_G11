import { pool } from "../db.js";

export async function listServices() {
  const [rows] = await pool.execute(
    `SELECT service_id, service_name, category, product_type, description
       FROM services
      ORDER BY category, service_name`,
  );
  return rows;
}

export async function listProvidersForService(serviceId) {
  const [rows] = await pool.execute(
    `SELECT p.user_id AS provider_id, p.business_name, p.office_address,
            p.operating_hours, p.description, u.phone, u.area_name, u.city,
            o.price
       FROM offers o
       JOIN providers p ON p.user_id = o.provider_id
       JOIN users u ON u.user_id = p.user_id
      WHERE o.service_id = ? AND p.verification_status = 'approved'
      ORDER BY o.price ASC`,
    [serviceId],
  );
  return rows;
}
