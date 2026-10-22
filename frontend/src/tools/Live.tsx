import React, { useEffect, useState } from "react";
import { get } from "../lib/api";
import { Num, Result, ErrorText } from "../components/ui";

const DEFAULT_CURRENCIES: Record<string, string> = {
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
};

export function Currency() {
  const [list, setList] = useState<Record<string, string>>(DEFAULT_CURRENCIES);
  const [amount, setAmount] = useState("100");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("EUR");
  const [res, setRes] = useState<{
    amount: number;
    from: string;
    to: string;
    result: number;
    date: string;
  } | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    get("/currencies")
      .then((data) => {
        if (data && typeof data === "object") {
          setList({ ...DEFAULT_CURRENCIES, ...data });
        }
      })
      .catch(() => {
        // Keep default list
      });
  }, []);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    try {
      const data = await get(`/currency?from=${from}&to=${to}&amount=${amount}`);
      setRes(data);
    } catch (x: any) {
      setErr(x.message || "Failed to fetch live exchange rate.");
      setRes(null);
    }
    setBusy(false);
  }

  const opts = Object.entries(list).map(([c, n]) => (
    <option key={c} value={c}>
      {c} – {n}
    </option>
  ));

  return (
    <form onSubmit={run} className="max-w-md space-y-4">
      <Num label="Amount to Convert" value={amount} min="0" onChange={(e) => setAmount(e.target.value)} />
      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <div>
          <label className="label" htmlFor="f">From</label>
          <select id="f" className="field text-sm" value={from} onChange={(e) => setFrom(e.target.value)}>
            {opts}
          </select>
        </div>
        <button
          type="button"
          aria-label="Swap currencies"
          className="btn2 !px-3 !py-2 mt-5 shrink-0"
          onClick={() => {
            setFrom(to);
            setTo(from);
          }}
        >
          ⇄
        </button>
        <div>
          <label className="label" htmlFor="t">To</label>
          <select id="t" className="field text-sm" value={to} onChange={(e) => setTo(e.target.value)}>
            {opts}
          </select>
        </div>
      </div>
      <button className="btn w-full" disabled={busy || !amount || isNaN(+amount)}>
        {busy ? "Converting exchange rate…" : "Convert Currency"}
      </button>
      <ErrorText>{err}</ErrorText>
      {res && (
        <Result className="border-ember/30 bg-ember/5">
          <div className="text-xs text-haze mb-1">Live Exchange Result</div>
          <div className="text-2xl sm:text-3xl font-light">
            {res.amount} <span className="text-sm font-normal text-haze">{res.from}</span> ={" "}
            <span className="text-ember font-medium">{res.result}</span>{" "}
            <span className="text-sm font-normal text-stone-200">{res.to}</span>
          </div>
          <div className="mt-2 text-xs text-haze">Official market rates from {res.date}</div>
        </Result>
      )}
    </form>
  );
}

export function Weather() {
  const [city, setCity] = useState("London");
  const [w, setW] = useState<{
    name: string;
    country: string;
    temp: number;
    humidity: number;
    wind: number;
  } | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (city.trim().length < 2) return;
    setErr("");
    setBusy(true);
    try {
      const data = await get(`/weather?city=${encodeURIComponent(city.trim())}`);
      setW(data);
    } catch (x: any) {
      setErr(x.message || "Failed to find weather for that location.");
      setW(null);
    }
    setBusy(false);
  }

  const popularCities = ["New York", "London", "Tokyo", "Paris", "Dubai", "Mumbai"];

  return (
    <div className="max-w-md space-y-4">
      <form onSubmit={run} className="space-y-4">
        <div>
          <label className="label" htmlFor="c">City or Location</label>
          <input
            id="c"
            className="field"
            placeholder="e.g. London, Tokyo, San Francisco"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {popularCities.map((c) => (
            <button
              key={c}
              type="button"
              className="rounded-full border border-white/10 px-3 py-1 text-xs text-haze hover:text-white hover:border-white/30"
              onClick={() => {
                setCity(c);
              }}
            >
              {c}
            </button>
          ))}
        </div>
        <button className="btn w-full" disabled={busy || city.trim().length < 2}>
          {busy ? "Checking live weather…" : "Get Weather"}
        </button>
        <ErrorText>{err}</ErrorText>
      </form>

      {w && (
        <Result className="border-white/15">
          <div className="flex items-start justify-between">
            <div>
              <div className="text-base font-medium text-stone-200">
                {w.name}, <span className="text-haze">{w.country}</span>
              </div>
              <div className="text-4xl sm:text-5xl font-light text-ember mt-2">
                {Math.round(w.temp)}°C
                <span className="text-lg text-haze ml-2">
                  ({Math.round((w.temp * 9) / 5 + 32)}°F)
                </span>
              </div>
            </div>
            <div className="text-3xl">⛅</div>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-haze border-t border-white/5 pt-3">
            <div>💧 Humidity: <span className="text-stone-200 font-medium">{w.humidity}%</span></div>
            <div>💨 Wind speed: <span className="text-stone-200 font-medium">{w.wind} km/h</span></div>
          </div>
        </Result>
      )}
    </div>
  );
}

export function Dictionary() {
  const [word, setWord] = useState("serendipity");
  const [d, setD] = useState<{
    word: string;
    phonetic?: string;
    meanings: { pos: string; defs: string[] }[];
  } | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(e: React.FormEvent) {
    e.preventDefault();
    if (!word.trim()) return;
    setErr("");
    setBusy(true);
    try {
      const data = await get(`/define?word=${encodeURIComponent(word.trim())}`);
      setD(data);
    } catch (x: any) {
      setErr(x.message || "No definition found. Check the spelling.");
      setD(null);
    }
    setBusy(false);
  }

  return (
    <div className="max-w-xl space-y-4">
      <form onSubmit={run} className="space-y-4">
        <div>
          <label className="label" htmlFor="w">English word</label>
          <input
            id="w"
            className="field"
            placeholder="e.g. serendipity, ephemeral, resilient"
            value={word}
            onChange={(e) => setWord(e.target.value)}
          />
        </div>
        <button className="btn w-full sm:w-auto" disabled={busy || !word.trim()}>
          {busy ? "Looking up…" : "Find Meaning"}
        </button>
        <ErrorText>{err}</ErrorText>
      </form>

      {d && (
        <div className="glass space-y-4 p-5 sm:p-6 !rounded-2xl">
          <div className="border-b border-white/10 pb-3">
            <div className="text-2xl sm:text-3xl font-light text-stone-100">{d.word}</div>
            {d.phonetic && <div className="text-sm font-mono text-ember mt-0.5">{d.phonetic}</div>}
          </div>
          <div className="space-y-4">
            {d.meanings.map((m, idx) => (
              <div key={idx} className="space-y-1.5">
                <span className="inline-block rounded-full bg-ember/15 px-2.5 py-0.5 text-xs italic font-medium text-ember">
                  {m.pos}
                </span>
                <ul className="list-disc space-y-1.5 pl-5 text-sm text-stone-300 leading-relaxed">
                  {m.defs.map((x, i) => (
                    <li key={i}>{x}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
