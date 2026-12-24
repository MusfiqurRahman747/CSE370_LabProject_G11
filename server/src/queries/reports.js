import { pool } from "../db.js";

async function totals() {
  const [[row]] = await pool.execute(
    `SELECT COUNT(*) AS total_inquiries,
            SUM(cs.current_status = 'pending')     AS pending,
            SUM(cs.current_status = 'accepted')    AS accepted,
            SUM(cs.current_status = 'in_progress') AS in_progress,
            SUM(cs.current_status = 'completed')   AS completed,
            SUM(cs.current_status = 'rejected')    AS rejected,
            SUM(CASE WHEN cs.current_status = 'completed' THEN o.price ELSE 0 END) AS completed_value,
            COUNT(DISTINCT cs.customer_id) AS customers,
            SUM(cs.created_at >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)) AS last_30_days
       FROM customer_support cs
       LEFT JOIN offers o ON o.provider_id = cs.provider_id AND o.service_id = cs.service_id`,
  );
  return Object.fromEntries(Object.entries(row).map(([k, v]) => [k, Number(v ?? 0)]));
}

async function categoryDemand() {
  const [rows] = await pool.execute(
    `SELECT c.category_id, c.category_name,
            COUNT(cs.support_id) AS inquiries,
            SUM(cs.current_status = 'completed') AS completed
       FROM categories c
       LEFT JOIN services s          ON s.category_id = c.category_id
       LEFT JOIN customer_support cs ON cs.service_id = s.service_id
      GROUP BY c.category_id, c.category_name
      ORDER BY inquiries DESC, c.category_name`,
  );
  return rows.map((r) => ({ ...r, inquiries: Number(r.inquiries), completed: Number(r.completed ?? 0) }));
}

async function serviceDemand() {
  const [rows] = await pool.execute(
    `SELECT s.service_id, s.service_name, c.category_name AS category,
            COUNT(cs.support_id) AS inquiries
       FROM services s
       JOIN categories c ON c.category_id = s.category_id
       JOIN customer_support cs ON cs.service_id = s.service_id
      GROUP BY s.service_id, s.service_name, c.category_name
      ORDER BY inquiries DESC, s.service_name
      LIMIT 5`,
  );
  return rows.map((r) => ({ ...r, inquiries: Number(r.inquiries) }));
}

async function providerDemand() {
  const [rows] = await pool.execute(
    `SELECT p.user_id AS provider_id, p.business_name, u.area_name, u.city,
            COUNT(cs.support_id) AS inquiries,
            SUM(cs.current_status = 'completed') AS completed,
            SUM(cs.current_status = 'rejected')  AS rejected,
            SUM(cs.current_status IN ('pending', 'accepted', 'in_progress')) AS open_jobs,
            ROUND(100 * SUM(cs.current_status = 'completed')
                  / NULLIF(SUM(cs.current_status IN ('completed', 'rejected')), 0)) AS completion_rate
       FROM providers p
       JOIN users u ON u.user_id = p.user_id
       LEFT JOIN customer_support cs ON cs.provider_id = p.user_id
      WHERE p.verification_status = 'approved'
         OR p.user_id IN (SELECT provider_id FROM customer_support)
      GROUP BY p.user_id, p.business_name, u.area_name, u.city
      ORDER BY inquiries DESC, p.business_name`,
  );
  return rows.map((r) => ({
    ...r,
    inquiries: Number(r.inquiries),
    completed: Number(r.completed ?? 0),
    rejected: Number(r.rejected ?? 0),
    open_jobs: Number(r.open_jobs ?? 0),
    completion_rate: r.completion_rate === null ? null : Number(r.completion_rate),
  }));
}

async function servicePrices() {
  const [rows] = await pool.execute(
    `SELECT s.service_id, s.service_name, c.category_name AS category,
            COUNT(o.provider_id) AS providers,
            ROUND(AVG(o.price)) AS avg_price, MIN(o.price) AS min_price, MAX(o.price) AS max_price,
            (SELECT COUNT(*) FROM customer_support cs WHERE cs.service_id = s.service_id) AS inquiries
       FROM services s
       JOIN categories c  ON c.category_id = s.category_id
       JOIN offers o      ON o.service_id = s.service_id
       JOIN providers p   ON p.user_id = o.provider_id AND p.verification_status = 'approved'
      GROUP BY s.service_id, s.service_name, c.category_name
      ORDER BY c.category_name, avg_price DESC`,
  );
  return rows.map((r) => ({ ...r, providers: Number(r.providers), avg_price: Number(r.avg_price), inquiries: Number(r.inquiries) }));
}

async function monthlyDemand() {
  const [rows] = await pool.execute(
    `SELECT DATE_FORMAT(cs.created_at, '%Y-%m') AS month,
            COUNT(*) AS inquiries,
            SUM(cs.current_status = 'completed') AS completed
       FROM customer_support cs
      WHERE cs.created_at >= DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 11 MONTH)
      GROUP BY month
      ORDER BY month`,
  );
  const byMonth = new Map(rows.map((r) => [r.month, r]));
  const now = new Date();
  return Array.from({ length: 12 }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const r = byMonth.get(key);
    return { month: key, inquiries: Number(r?.inquiries ?? 0), completed: Number(r?.completed ?? 0) };
  });
}

export async function getReports() {
  const [summary, categories, topServices, providers, prices, monthly] = await Promise.all([
    totals(), categoryDemand(), serviceDemand(), providerDemand(), servicePrices(), monthlyDemand(),
  ]);
  return { summary, categories, topServices, providers, prices, monthly };
}
