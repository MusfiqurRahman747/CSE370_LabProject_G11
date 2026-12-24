import { Router } from "express";
import { z } from "zod";
import { createMessage } from "../queries/contact.js";

const router = Router();

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name").max(100),
  email: z.string().trim().email("Enter an email address like name@example.com").max(150),
  subject: z.string().trim().max(150, "Keep the subject under 150 characters").optional(),
  message: z.string().trim().min(10, "Write at least 10 characters so we can help").max(5000),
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