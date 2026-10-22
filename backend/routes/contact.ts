import { Router, type Request, type Response } from "express";

const router = Router();

router.post("/", (req: Request, res: Response) => {
  const { name = "", email = "", message = "" } = req.body || {};
  if (name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(email) || message.trim().length < 10) {
    return res.status(400).json({
      error: "Please enter your name, a valid email address, and a message of at least 10 characters.",
    });
  }
  console.log(`[TheQuickToolz Contact Received] From: ${name} (${email}) | Message: ${message}`);
  res.json({ ok: true, message: "Thank you for contacting The Quick Toolz. We will reply within 24-48 hours." });
});

export default router;
