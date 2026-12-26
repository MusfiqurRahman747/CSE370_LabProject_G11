import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { requireAdminCode } from "../../middleware/adminCode.js";
import { listApplications, setApplicationStatus, listAllRequests, getRequestHistory } from "../queries/admin.js";
import { getReports } from "../queries/reports.js";
import { listMessages } from "../queries/contact.js";
import { changeStatus } from "../queries/support.js";

const router = Router();

router.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    skipSuccessfulRequests: true,
    message: { error: "Too many wrong attempts. Try again in 15 minutes." },
  })
);
router.use(requireAdminCode);

router.post("/verify", (_req, res) => res.json({ ok: true }));

router.get("/applications", async (_req, res) => {
  res.json(await listApplications());
});

router.patch("/applications/:id", async (req, res) => {
  const parsed = z.object({ status: z.enum(["approved", "rejected", "pending"]) }).safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid status" });

  const found = await setApplicationStatus(Number(req.params.id), parsed.data.status);
  if (!found) return res.status(404).json({ error: "Provider not found" });
  res.json({ message: "Updated" });
});

const STATUS = z.enum(["pending", "accepted", "in_progress", "completed", "rejected"]);

export const requestFilters = z.object({
  status: STATUS.optional(),
  provider_id: z.coerce.number().int().positive().optional(),
  q: z.string().trim().max(100).optional().transform((v) => v || undefined),
});

export const statusUpdate = z
  .object({
    status: STATUS,
    remarks: z.string().trim().max(255).optional(),
  })
  .refine((d) => d.status !== "rejected" || d.remarks, {
    message: "Give the customer a reason for rejecting",
    path: ["remarks"],
  });

router.get("/requests", async (req, res) => {
  const parsed = requestFilters.safeParse(req.query);
  if (!parsed.success) return res.status(400).json({ error: "Invalid filters" });
  res.json(await listAllRequests(parsed.data));
});

router.get("/requests/:id/history", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: "Invalid inquiry ID" });
  res.json(await getRequestHistory(id));
});

router.get("/reports", async (_req, res) => {
  res.json(await getReports());
});

router.patch("/requests/:id/status", async (req, res) => {
  const parsed = statusUpdate.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid update", errors: parsed.error.flatten().fieldErrors });
  }

  await changeStatus(Number(req.params.id), parsed.data.status, parsed.data.remarks);
  res.json({ message: "Status updated" });
});

router.get("/messages", async (_req, res) => {
  res.json(await listMessages());
});

export default router;