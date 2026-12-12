import { Router } from "express";
import { listReviews } from "../queries/reviews.js";

const router = Router();

router.get("/", async (_req, res) => {
  res.json(await listReviews());
});

export default router;