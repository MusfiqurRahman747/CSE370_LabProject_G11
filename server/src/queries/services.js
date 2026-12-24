import { pool } from "../db.js";

const APPROVED_OFFERS = `FROM offers o
         JOIN providers p ON p.user_id = o.provider_id
        WHERE o.service_id = s.service_id AND p.verification_status = 'approved'`;

export async function listServices() {
  const [rows] = await pool.execute(
    `SELECT s.service_id, s.service_name, s.category_id, c.category_name AS category,
            s.product_type, s.description,
            (SELECT COUNT(*) ${APPROVED_OFFERS}) AS provider_count,
            (SELECT MIN(o.price) ${APPROVED_OFFERS}) AS min_price
       FROM services s
       JOIN categories c ON c.category_id = s.category_id
      ORDER BY c.category_name, s.service_name`,
  );
  return rows;
}

export async function compareService(serviceId) {
  const [services] = await pool.execute(
    `SELECT s.service_id, s.service_name, s.category_id, c.category_name AS category,
            s.product_type, s.description
       FROM services s
       JOIN categories c ON c.category_id = s.category_id
      WHERE s.service_id = ?`,
    [serviceId],
  );
  if (!services[0]) return null;

  const [[stats]] = await pool.execute(
    `SELECT COUNT(*) AS provider_count, MIN(o.price) AS min_price,
            MAX(o.price) AS max_price, ROUND(AVG(o.price), 2) AS avg_price
       FROM offers o
       JOIN providers p ON p.user_id = o.provider_id
      WHERE o.service_id = ? AND p.verification_status = 'approved'`,
    [serviceId],
  );

  const [providers] = await pool.execute(
    `SELECT p.user_id AS provider_id, p.business_name, p.office_address, p.operating_hours,
            u.phone, u.area_name, u.city, o.price,
            ROUND(o.price - (SELECT AVG(o2.price)
                               FROM offers o2
                               JOIN providers p2 ON p2.user_id = o2.provider_id
                              WHERE o2.service_id = o.service_id
                                AND p2.verification_status = 'approved'), 2) AS diff_from_avg,
            (SELECT ROUND(AVG(r.rating), 1)
               FROM reviews r JOIN customer_support cs ON cs.support_id = r.support_id
              WHERE cs.provider_id = p.user_id) AS avg_rating,
            (SELECT COUNT(*)
               FROM reviews r JOIN customer_support cs ON cs.support_id = r.support_id
              WHERE cs.provider_id = p.user_id) AS review_count
       FROM offers o
       JOIN providers p ON p.user_id = o.provider_id
       JOIN users u     ON u.user_id = p.user_id
      WHERE o.service_id = ? AND p.verification_status = 'approved'
      ORDER BY o.price ASC, p.business_name`,
    [serviceId],
  );

  return {
    service: services[0],
    stats: { ...stats, avg_price: stats.avg_price === null ? null : Number(stats.avg_price) },
    providers: providers.map((row) => ({
      ...row,
      diff_from_avg: row.diff_from_avg === null ? null : Number(row.diff_from_avg),
      avg_rating: row.avg_rating === null ? null : Number(row.avg_rating),
    })),
  };
}
