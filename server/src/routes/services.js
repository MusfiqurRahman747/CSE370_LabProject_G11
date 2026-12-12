import { Router } from "express";
import { listProvidersForService, listServices } from "../queries/services.js";

const router = Router();

router.get("/", async (_req, res) => {
  res.json(await listServices());
});

router.get("/:id/providers", async (req, res) => {
  const serviceId = Number(req.params.id);
  if (!Number.isInteger(serviceId) || serviceId < 1) {
    return res.status(400).json({ error: "Invalid service ID" });
  }
  res.json(await listProvidersForService(serviceId));
});

export default router;
