import { Router } from "express";
import { getStats } from "../queries/stats.js";

const router = Router();

router.get("/", async (_req, res) => {
  res.json(await getStats());
});

export default router;
