import { Router } from "express";
import { z } from "zod";
import { createMessage } from "../queries/contact.js";

const router = Router();

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  subject: z.string().max(150).optional(),
  message: z.string().min(10),
});

router.post("/", async (req, res) => {
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten().fieldErrors });
  }
  await createMessage(parsed.data);
  res.status(201).json({ message: "Message received" });
});

export default router;