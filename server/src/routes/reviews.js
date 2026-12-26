import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { createReview, listReviews, reviewSummary } from "../queries/reviews.js";
import { trackSchema } from "./support.js";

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

const reviewLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  message: { error: "Too many attempts. Try again in 15 minutes." },
});

const reviewSchema = trackSchema.extend({
  rating: z.number({ error: "Choose a star rating" }).int().min(1).max(5),
  feedback: z.string().trim().min(5, "Write a few words about the repair").max(1000),
});

router.post("/", reviewLimit, async (req, res) => {
  const parsed = reviewSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
  }
  await createReview(parsed.data);
  res.status(201).json({ message: "Review saved" });
});

export default router;
