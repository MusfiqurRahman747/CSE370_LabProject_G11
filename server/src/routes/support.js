import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { createSupportRequest, getByTracking } from "../queries/support.js";

const router = Router();

const phone = z
  .string()
  .trim()
  .regex(/^\+?[0-9][0-9\s-]{5,19}$/, "Enter a valid phone number");
const optionalText = (max) => z.string().trim().max(max).optional().or(z.literal(""));

const requestSchema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  phone,
  email: z.string().trim().email("Enter a valid email address").max(150).optional().or(z.literal("")),
  home_address: optionalText(255),
  area_name: optionalText(100),
  city: optionalText(100),
  provider_id: z.number().int().positive(),
  service_id: z.number().int().positive(),
  support_type: optionalText(50),
  problem_description: z.string().trim().min(10, "Describe the problem in at least 10 characters").max(2000),
  pickup_mode: z.enum(["self_dropoff", "provider_pickup"]),
  delivery_mode: z.enum(["self_pickup", "home_delivery"]),
});

router.post("/", async (req, res) => {
  const parsed = requestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
  }
  res.status(201).json(await createSupportRequest(parsed.data));
});

const trackLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: { error: "Too many attempts. Try again in 15 minutes." },
});

export const trackSchema = z.object({
  tracking_id: z.string().trim().toUpperCase().min(4).max(30),
  phone,
});

router.post("/track", trackLimit, async (req, res) => {
  const parsed = trackSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
  }
  const data = await getByTracking(parsed.data.tracking_id, parsed.data.phone);
  if (!data) {
    return res.status(404).json({ error: "No inquiry matches this reference number and phone number" });
  }
  res.json(data);
});

export default router;
