import { timingSafeEqual } from "node:crypto";

export function requireAdminCode(req, res, next) {
  const given = Buffer.from(req.get("x-admin-code") ?? "");
  const real = Buffer.from(process.env.ADMIN_CODE ?? "");

  if (!real.length || given.length !== real.length || !timingSafeEqual(given, real)) {
    return res.status(401).json({ error: "Invalid admin code" });
  }
  next();
}