import { Router, type Request, type Response } from "express";
import {
  fetchCurrencies,
  convertCurrency,
  fetchWeather,
  fetchQrBuffer,
  fetchDictionary,
} from "../services/external";

const router = Router();

// Currencies
router.get("/currencies", async (_req: Request, res: Response) => {
  const currencies = await fetchCurrencies();
  res.json(currencies);
});

// Currency Conversion
router.get("/currency", async (req: Request, res: Response) => {
  const from = String(req.query.from || "USD").toUpperCase();
  const to = String(req.query.to || "EUR").toUpperCase();
  const amount = Number(req.query.amount);

  if (!/^[A-Z]{3}$/.test(from) || !/^[A-Z]{3}$/.test(to)) {
    return res.status(400).json({ error: "Please select two valid 3-letter currency codes." });
  }
  if (!isFinite(amount) || amount <= 0) {
    return res.status(400).json({ error: "Please enter an amount greater than 0." });
  }

  const result = await convertCurrency(from, to, amount);
  res.json(result);
});

// Weather
router.get("/weather", async (req: Request, res: Response) => {
  const city = String(req.query.city || "").trim();
  if (city.length < 2 || city.length > 80) {
    return res.status(400).json({ error: "Enter a valid city name (at least 2 letters)." });
  }

  try {
    const data = await fetchWeather(city);
    return res.json(data);
  } catch (err: any) {
    res.status(502).json({ error: err.message || "Weather service is currently unavailable." });
  }
});

// QR Code
router.get("/qr", async (req: Request, res: Response) => {
  const text = String(req.query.text || "");
  const size = Math.min(Math.max(parseInt(String(req.query.size)) || 300, 100), 1000);
  if (!text || text.length > 500) {
    return res.status(400).json({ error: "Please enter text or a link up to 500 characters." });
  }

  try {
    const buffer = await fetchQrBuffer(text, size);
    res.setHeader("Content-Type", "image/png");
    res.setHeader("Cache-Control", "public, max-age=86400");
    return res.send(buffer);
  } catch {
    res.status(502).json({ error: "QR code service is currently unavailable. Try again shortly." });
  }
});

// Dictionary
router.get("/define", async (req: Request, res: Response) => {
  const word = String(req.query.word || "").trim();
  if (!/^[A-Za-z' -]{1,40}$/.test(word)) {
    return res.status(400).json({ error: "Enter a single English word (letters only)." });
  }

  try {
    const data = await fetchDictionary(word);
    return res.json(data);
  } catch (err: any) {
    res.status(502).json({ error: err.message || "Dictionary lookup timed out." });
  }
});

export default router;
