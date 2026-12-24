import { Router } from "express";
import { z } from "zod";
import { listReviews, reviewSummary } from "../queries/reviews.js";

const router = Router();

const query = z.object({
  rating: z.coerce.number().int().min(1).max(5).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

router.get("/", async (req, res) => {
  const parsed = query.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: "Invalid filters" });
  res.json(await listReviews(parsed.data));
});

router.get("/summary", async (_req, res) => {
  res.json(await reviewSummary());
});

export default router;
