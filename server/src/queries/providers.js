import { pool } from "../db.js";
import { phoneDigits, samePhone } from "./support.js";

function offerConditions(f = {}) {
  const sql = [];
  const params = [];
  if (f.category_id) { sql.push("s.category_id = ?"); params.push(f.category_id); }
  if (f.service_id)  { sql.push("o.service_id = ?");  params.push(f.service_id); }
  if (f.min_price !== undefined) { sql.push("o.price >= ?"); params.push(f.min_price); }
  if (f.max_price !== undefined) { sql.push("o.price <= ?"); params.push(f.max_price); }
  return { sql, params };
}

export async function offersByProvider(filters = {}) {
  const { sql, params } = offerConditions(filters);
  const [rows] = await pool.execute(
    `SELECT o.provider_id, o.service_id, s.service_name, s.category_id,
            c.category_name AS category, o.price
       FROM offers o
       JOIN services s   ON s.service_id = o.service_id
       JOIN categories c ON c.category_id = s.category_id
      ${sql.length ? `WHERE ${sql.join(" AND ")}` : ""}
      ORDER BY s.service_name`,
    params
  );
  const map = new Map();
  for (const r of rows) {
    if (!map.has(r.provider_id)) map.set(r.provider_id, []);
    map.get(r.provider_id).push({
      service_id: r.service_id,
      service_name: r.service_name,
      category_id: r.category_id,
      category: r.category,
      price: r.price,
    });
  }
  return map;
}

export async function listApprovedProviders(f = {}) {
  const where = ["p.verification_status = 'approved'"];
  const params = [];

  if (f.q) {
    const like = `%${f.q}%`;
    where.push(`(p.business_name LIKE ? OR p.description LIKE ?
                 OR EXISTS (SELECT 1 FROM offers o JOIN services s ON s.service_id = o.service_id
                             WHERE o.provider_id = p.user_id AND s.service_name LIKE ?))`);
    params.push(like, like, like);
  }
  if (f.city) { where.push("u.city = ?"); params.push(f.city); }
  if (f.area) {
    const like = `%${f.area}%`;
    where.push("(u.area_name LIKE ? OR u.city LIKE ? OR p.office_address LIKE ?)");
    params.push(like, like, like);
  }

  const offer = offerConditions(f);
  if (offer.sql.length) {
    where.push(`EXISTS (SELECT 1 FROM offers o JOIN services s ON s.service_id = o.service_id
                         WHERE o.provider_id = p.user_id AND ${offer.sql.join(" AND ")})`);
    params.push(...offer.params);
  }

  const order = {
    name: "p.business_name",
    price: "min_price, p.business_name",
    rating: "avg_rating IS NULL, avg_rating DESC, p.business_name",
  }[f.sort ?? "name"];

  const [providers] = await pool.execute(
    `SELECT p.user_id AS provider_id, p.business_name, p.office_address,
            p.operating_hours, p.description, u.phone, u.email, u.area_name, u.city,
            (SELECT MIN(o.price) FROM offers o JOIN services s ON s.service_id = o.service_id
              WHERE ${["o.provider_id = p.user_id", ...offer.sql].join(" AND ")}) AS min_price,
            (SELECT ROUND(AVG(r.rating), 1)
               FROM reviews r JOIN customer_support cs ON cs.support_id = r.support_id
              WHERE cs.provider_id = p.user_id) AS avg_rating,
            (SELECT COUNT(*)
               FROM reviews r JOIN customer_support cs ON cs.support_id = r.support_id
              WHERE cs.provider_id = p.user_id) AS review_count
       FROM providers p
       JOIN users u ON u.user_id = p.user_id
      WHERE ${where.join(" AND ")}
      ORDER BY ${order}`,
    [...offer.params, ...params]
  );
  const offers = await offersByProvider(f);
  return providers.map((p) => ({
    ...p,
    avg_rating: p.avg_rating === null ? null : Number(p.avg_rating),
    offers: offers.get(p.provider_id) ?? [],
  }));
}

export async function findProviderLogin(shopName, phone) {
  const [rows] = await pool.execute(
    `SELECT p.user_id AS provider_id, p.business_name, p.verification_status
       FROM providers p
       JOIN users u ON u.user_id = p.user_id
      WHERE p.business_name = ? AND ${samePhone("u.phone")}
      ORDER BY p.verification_status = 'approved' DESC, p.user_id
      LIMIT 1`,
    [shopName, phoneDigits(phone)]
  );
  return rows[0] ?? null;
}

export async function listAreas() {
  const [rows] = await pool.execute(
    `SELECT u.city, u.area_name, COUNT(*) AS provider_count
       FROM providers p
       JOIN users u ON u.user_id = p.user_id
      WHERE p.verification_status = 'approved' AND u.city IS NOT NULL
      GROUP BY u.city, u.area_name
      ORDER BY u.city, u.area_name`
  );
  return rows;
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
