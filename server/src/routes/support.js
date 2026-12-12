import { Router } from "express";
import { z } from "zod";
import { createSupportRequest, getByTracking } from "../queries/support.js";

const router = Router();

const requestSchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(6),
  email: z.string().email(),
  home_address: z.string().min(5),
  area_name: z.string().optional(),
  city: z.string().optional(),
  provider_id: z.number().int(),
  service_id: z.number().int(),
  support_type: z.string().optional(),
  problem_description: z.string().min(5),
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

router.get("/track/:trackingId", async (req, res) => {
  const data = await getByTracking(req.params.trackingId);
  if (!data) return res.status(404).json({ error: "Tracking ID not found" });
  res.json(data);
});

export default router;