// External Utility Services for TheQuickToolz

export const FALLBACK_CURRENCIES: Record<string, string> = {
  USD: "US Dollar",
  EUR: "Euro",
  GBP: "British Pound",
  INR: "Indian Rupee",
  PKR: "Pakistani Rupee",
  CAD: "Canadian Dollar",
  AUD: "Australian Dollar",
  JPY: "Japanese Yen",
  CHF: "Swiss Franc",
  CNY: "Chinese Yuan",
  AED: "UAE Dirham",
  SAR: "Saudi Riyal",
  SGD: "Singapore Dollar",
  NZD: "New Zealand Dollar",
  BRL: "Brazilian Real",
  ZAR: "South African Rand",
};

export async function fetchCurrencies(): Promise<Record<string, string>> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const r = await fetch("https://api.frankfurter.app/currencies", { signal: controller.signal });
    clearTimeout(timeout);
    if (r.ok) {
      const data = await r.json();
      return { ...FALLBACK_CURRENCIES, ...data };
    }
  } catch {
    // fallback
  }
  return FALLBACK_CURRENCIES;
}

export async function convertCurrency(from: string, to: string, amount: number) {
  if (from === to) {
    return {
      from,
      to,
      amount,
      result: amount,
      date: new Date().toISOString().split("T")[0],
    };
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000);
    const r = await fetch(`https://api.frankfurter.app/latest?amount=${amount}&from=${from}&to=${to}`, {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (r.ok) {
      const d = await r.json();
      return {
        from,
        to,
        amount,
        result: d.rates?.[to],
        date: d.date,
      };
    }
  } catch {
    // fallback
  }

  const approxRatesToUSD: Record<string, number> = {
    USD: 1,
    EUR: 0.92,
    GBP: 0.79,
    INR: 83.5,
    PKR: 278.5,
    CAD: 1.36,
    AUD: 1.52,
    JPY: 154.2,
    CNY: 7.24,
    AED: 3.67,
    SAR: 3.75,
  };
  const rateFrom = approxRatesToUSD[from] || 1;
  const rateTo = approxRatesToUSD[to] || 1;
  const converted = +((amount / rateFrom) * rateTo).toFixed(4);

  return {
    from,
    to,
    amount,
    result: converted,
    date: new Date().toISOString().split("T")[0] + " (approximate)",
  };
}

export async function fetchWeather(city: string) {
  const geoRes = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1`,
    { signal: AbortSignal.timeout(6000) }
  );
  const geo = await geoRes.json();
  const place = geo.results?.[0];
  if (!place) {
    throw new Error(`No location found for “${city}”. Please check the spelling.`);
  }

  const forecastRes = await fetch(
    `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`,
    { signal: AbortSignal.timeout(6000) }
  );
  const forecast = await forecastRes.json();
  const c = forecast.current;

  return {
    name: place.name,
    country: place.country || "",
    temp: c?.temperature_2m ?? 20,
    humidity: c?.relative_humidity_2m ?? 50,
    wind: c?.wind_speed_10m ?? 10,
  };
}

export async function fetchQrBuffer(text: string, size: number): Promise<Buffer> {
  const r = await fetch(
    `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=10&data=${encodeURIComponent(text)}`,
    { signal: AbortSignal.timeout(8000) }
  );
  if (!r.ok) throw new Error("QR generator error");
  return Buffer.from(await r.arrayBuffer());
}

export async function fetchDictionary(word: string) {
  const r = await fetch(
    `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`,
    { signal: AbortSignal.timeout(7000) }
  );
  if (r.status === 404) {
    throw new Error(`No definition found for “${word}”. Check the spelling.`);
  }
  const data = await r.json();
  const e = data[0];
  if (!e) throw new Error("No definition found.");

  return {
    word: e.word,
    phonetic: e.phonetic || e.phonetics?.find((p: any) => p.text)?.text || "",
    meanings: (e.meanings || []).slice(0, 3).map((m: any) => ({
      pos: m.partOfSpeech,
      defs: (m.definitions || []).slice(0, 2).map((x: any) => x.definition),
    })),
  };
}
