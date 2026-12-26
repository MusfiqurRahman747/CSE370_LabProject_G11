import { Router } from "express";
import rateLimit from "express-rate-limit";
import { requireProvider } from "../../middleware/providerLogin.js";
import { listAllRequests, getRequestHistory } from "../queries/admin.js";
import { listReviews, reviewSummary } from "../queries/reviews.js";
import { changeStatus } from "../queries/support.js";
import { requestFilters, statusUpdate } from "./admin.js";

const router = Router();

router.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    message: { error: "Too many wrong attempts. Try again in 15 minutes." },
  })
);
router.use(requireProvider);

router.post("/verify", (req, res) => {
  const { provider_id, business_name } = req.provider;
  res.json({ provider_id, business_name });
});

router.get("/requests", async (req, res) => {
  const parsed = requestFilters.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: "Invalid filters" });
  res.json(await listAllRequests({ ...parsed.data, provider_id: req.provider.provider_id }));
});

router.get("/requests/:id/history", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Invalid inquiry ID" });
  res.json(await getRequestHistory(id, req.provider.provider_id));
});

router.patch("/requests/:id/status", async (req, res) => {
  const parsed = statusUpdate.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid update", errors: parsed.error.flatten().fieldErrors });
  }
  await changeStatus(Number(req.params.id), parsed.data.status, parsed.data.remarks, req.provider.provider_id);
  res.json({ message: "Status updated" });
});

router.get("/reviews", async (req, res) => {
  const provider_id = req.provider.provider_id;
  const [summary, reviews] = await Promise.all([reviewSummary({ provider_id }), listReviews({ provider_id })]);
  res.json({ summary, reviews });
});

export default router;
