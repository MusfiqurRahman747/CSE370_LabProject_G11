import { Router } from "express";
import { compareService, listServices } from "../queries/services.js";

const router = Router();

router.get("/", async (_req, res) => {
  res.json(await listServices());
});

router.get("/:id/compare", async (req, res) => {
  const serviceId = Number(req.params.id);
  if (!Number.isInteger(serviceId) || serviceId < 1) {
    return res.status(400).json({ error: "Invalid service ID" });
  }
  const data = await compareService(serviceId);
  if (!data) return res.status(404).json({ error: "Service not found" });
  res.json(data);
});

export default router;
