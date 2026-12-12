import { pool } from "../db.js";

export async function offersByProvider() {
  const [rows] = await pool.execute(
    `SELECT o.provider_id, o.service_id, s.service_name, s.category, o.price
       FROM offers o JOIN services s ON s.service_id = o.service_id
      ORDER BY s.service_name`
  );
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.provider_id)) map.set(r.provider_id, []);
    map.get(r.provider_id).push({
      service_id: r.service_id,
      service_name: r.service_name,
      category: r.category,
      price: r.price,
    });
  }
  return map;
}

export async function listApprovedProviders() {
  const [providers] = await pool.execute(
    `SELECT p.user_id AS provider_id, p.business_name, p.office_address,
            p.operating_hours, p.description, u.phone, u.email, u.area_name, u.city,
            (SELECT ROUND(AVG(r.rating), 1)
               FROM reviews r JOIN customer_support cs ON cs.support_id = r.support_id
              WHERE cs.provider_id = p.user_id) AS avg_rating,
            (SELECT COUNT(*)
               FROM reviews r JOIN customer_support cs ON cs.support_id = r.support_id
              WHERE cs.provider_id = p.user_id) AS review_count
       FROM providers p
       JOIN users u ON u.user_id = p.user_id
      WHERE p.verification_status = 'approved'
      ORDER BY p.business_name`
  );
  const offers = await offersByProvider();
  return providers.map((p) => ({
    ...p,
    avg_rating: p.avg_rating === null ? null : Number(p.avg_rating),
    offers: offers.get(p.provider_id) ?? [],
  }));
}

export async function createProviderApplication(d) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();


    const [existing] = await conn.execute("SELECT user_id FROM users WHERE email = ?", [d.email]);
    let userId;
    if (existing[0]) {
      userId = existing[0].user_id;
      const [already] = await conn.execute("SELECT user_id FROM providers WHERE user_id = ?", [userId]);
      if (already[0]) {
        const err = new Error("An application or provider account with this email already exists.");
        err.status = 409;
        throw err;
      }
    } else {
      const [u] = await conn.execute(
        "INSERT INTO users (name, phone, email, area_name, city) VALUES (?, ?, ?, ?, ?)",
        [d.name, d.phone, d.email, d.area_name ?? null, d.city ?? null]
      );
      userId = u.insertId;
    }

    await conn.execute(
      `INSERT INTO providers
         (user_id, business_name, office_address, operating_hours, description, verification_status)
       VALUES (?, ?, ?, ?, ?, 'pending')`,
      [userId, d.business_name, d.office_address, d.operating_hours, d.description]
    );

    for (const o of d.offers) {
      await conn.execute(
        "INSERT INTO offers (provider_id, service_id, price) VALUES (?, ?, ?)",
        [userId, o.service_id, o.price]
      );
    }

    await conn.commit();
    return { providerId: userId };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}