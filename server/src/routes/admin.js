import { Router } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { requireAdminCode } from "../../middleware/adminCode.js";
import { listApplications, setApplicationStatus, listAllRequests } from "../queries/admin.js";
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

router.get("/requests", async (_req, res) => {
  res.json(await listAllRequests());
});

router.patch("/requests/:id/status", async (req, res) => {
  const parsed = z
    .object({
      status: z.enum(["pending", "accepted", "in_repair", "ready", "completed", "cancelled"]),
      remarks: z.string().max(255).optional(),
    })
    .safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Invalid status" });

  await changeStatus(Number(req.params.id), parsed.data.status, parsed.data.remarks);
  res.json({ message: "Status updated" });
});

router.get("/messages", async (_req, res) => {
  res.json(await listMessages());
});

export default router;