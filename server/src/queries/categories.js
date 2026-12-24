import { pool } from "../db.js";

export async function listCategories() {
  const [rows] = await pool.execute(
    `SELECT c.category_id, c.category_name, c.description,
            COUNT(DISTINCT s.service_id) AS service_count,
            COUNT(DISTINCT CASE WHEN p.verification_status = 'approved' THEN o.provider_id END) AS provider_count,
            MIN(CASE WHEN p.verification_status = 'approved' THEN o.price END) AS starting_price
       FROM categories c
       LEFT JOIN services s  ON s.category_id = c.category_id
       LEFT JOIN offers o    ON o.service_id = s.service_id
       LEFT JOIN providers p ON p.user_id = o.provider_id
      GROUP BY c.category_id, c.category_name, c.description
      ORDER BY c.category_name`,
  );
  return rows;
}
