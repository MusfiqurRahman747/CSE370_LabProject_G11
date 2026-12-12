import { Router } from "express";
import { z } from "zod";
import { listApprovedProviders, createProviderApplication } from "../queries/providers.js";

const router = Router();

const applySchema = z.object({
  name: z.string().min(2),
  phone: z.string().min(6),
  email: z.string().email(),
  area_name: z.string().optional(),
  city: z.string().optional(),
  business_name: z.string().min(2),
  office_address: z.string().min(5),
  operating_hours: z.string().min(3),
  description: z.string().min(10),
  offers: z
    .array(z.object({ service_id: z.number().int(), price: z.number().positive() }))
    .min(1)
    .refine((o) => new Set(o.map((x) => x.service_id)).size === o.length, "Duplicate service"),
});

router.get("/", async (_req, res) => {
  res.json(await listApprovedProviders());
});

router.post("/apply", async (req, res) => {
  const parsed = applySchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
  }
  res.status(201).json(await createProviderApplication(parsed.data));
});

export default router;