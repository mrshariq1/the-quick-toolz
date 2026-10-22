import React, { useState } from "react";
import { Num, Result } from "../components/ui";

const fmt = (v: number) => (Number.isFinite(v) ? +v.toFixed(4) : "–");

export function Percent() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [c, setC] = useState("");
  const [d, setD] = useState("");
  const [e, setE] = useState("");
  const [f, setF] = useState("");

  const ok = (...v: string[]) => v.every((x) => x !== "" && !isNaN(+x));

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="glass space-y-3 p-5 flex flex-col justify-between">
        <div>
          <p className="text-sm font-medium text-stone-200">What is X% of Y?</p>
          <p className="text-xs text-haze mb-3">Calculate fraction or tax</p>
          <div className="space-y-2">
            <Num label="Percentage (X%)" value={a} onChange={(x) => setA(x.target.value)} />
            <Num label="Total (Y)" value={b} onChange={(x) => setB(x.target.value)} />
          </div>
        </div>
        <div className="pt-3 border-t border-white/5">
          <div className="text-xs text-haze">Result</div>
          <div className="text-3xl font-light text-ember">{ok(a, b) ? fmt((+a * +b) / 100) : "–"}</div>
        </div>
      </div>

      <div className="glass space-y-3 p-5 flex flex-col justify-between">
        <div>
          <p className="text-sm font-medium text-stone-200">X is what percent of Y?</p>
          <p className="text-xs text-haze mb-3">Find relative ratio</p>
          <div className="space-y-2">
            <Num label="Part (X)" value={c} onChange={(x) => setC(x.target.value)} />
            <Num label="Whole (Y)" value={d} onChange={(x) => setD(x.target.value)} />
          </div>
        </div>
        <div className="pt-3 border-t border-white/5">
          <div className="text-xs text-haze">Result</div>
          <div className="text-3xl font-light text-ember">
            {ok(c, d) && +d !== 0 ? fmt((+c / +d) * 100) + "%" : "–"}
          </div>
        </div>
      </div>

      <div className="glass space-y-3 p-5 flex flex-col justify-between sm:col-span-2 lg:col-span-1">
        <div>
          <p className="text-sm font-medium text-stone-200">Percent change from X to Y</p>
          <p className="text-xs text-haze mb-3">Increase or decrease rate</p>
          <div className="space-y-2">
            <Num label="Original value (X)" value={e} onChange={(x) => setE(x.target.value)} />
            <Num label="New value (Y)" value={f} onChange={(x) => setF(x.target.value)} />
          </div>
        </div>
        <div className="pt-3 border-t border-white/5">
          <div className="text-xs text-haze">Result</div>
          <div className="text-3xl font-light text-ember">
            {ok(e, f) && +e !== 0 ? (
              <>
                {fmt(((+f - +e) / +e) * 100)}%
                <span className="text-xs ml-2 text-haze font-normal">
                  {+f >= +e ? "increase ↗" : "decrease ↘"}
                </span>
              </>
            ) : (
              "–"
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function Bmi() {
  const [kg, setKg] = useState("");
  const [cm, setCm] = useState("");

  const numKg = +kg;
  const numCm = +cm;
  const v = numKg / (numCm / 100) ** 2;
  const ok = numKg > 0 && numCm > 0 && Number.isFinite(v);
  const cat =
    v < 18.5
      ? { label: "Underweight", color: "text-amber-400" }
      : v < 25
      ? { label: "Healthy Weight", color: "text-emerald-400" }
      : v < 30
      ? { label: "Overweight", color: "text-amber-400" }
      : { label: "Obese", color: "text-red-400" };

  return (
    <div className="max-w-md space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Num label="Weight (kg)" placeholder="70" value={kg} onChange={(e) => setKg(e.target.value)} />
        <Num label="Height (cm)" placeholder="175" value={cm} onChange={(e) => setCm(e.target.value)} />
      </div>

      <Result>
        <div className="text-xs text-haze mb-1">Body Mass Index (BMI)</div>
        <div className="text-4xl font-light">{ok ? v.toFixed(1) : "–"}</div>
        <div className={`mt-1 text-sm font-medium ${ok ? cat.color : "text-haze"}`}>
          {ok ? cat.label : "Enter your weight and height"}
        </div>
      </Result>

      <div className="glass p-4 text-xs space-y-1 text-haze">
        <div className="font-medium text-stone-200 mb-1">Standard BMI Categories:</div>
        <div>Underweight: &lt; 18.5</div>
        <div>Normal weight: 18.5 – 24.9</div>
        <div>Overweight: 25.0 – 29.9</div>
        <div>Obesity: &gt; 30.0</div>
      </div>
    </div>
  );
}

const UNITS: Record<string, Record<string, number>> = {
  Length: {
    Meter: 1,
    Kilometer: 1000,
    Centimeter: 0.01,
    Millimeter: 0.001,
    Mile: 1609.344,
    Yard: 0.9144,
    Foot: 0.3048,
    Inch: 0.0254,
  },
  Weight: {
    Kilogram: 1,
    Gram: 0.001,
    Milligram: 0.000001,
    Pound: 0.45359237,
    Ounce: 0.0283495,
  },
  Temperature: {
    Celsius: 0,
    Fahrenheit: 0,
    Kelvin: 0,
  },
};

export function Units() {
  const [cat, setCat] = useState("Length");
  const [from, setFrom] = useState("Meter");
  const [to, setTo] = useState("Kilometer");
  const [val, setVal] = useState("1");

  const keys = Object.keys(UNITS[cat] || {});

  const convert = () => {
    const x = +val;
    if (isNaN(x)) return NaN;
    if (cat === "Temperature") {
      let c = x;
      if (from === "Fahrenheit") c = ((x - 32) * 5) / 9;
      if (from === "Kelvin") c = x - 273.15;

      if (to === "Celsius") return c;
      if (to === "Fahrenheit") return (c * 9) / 5 + 32;
      if (to === "Kelvin") return c + 273.15;
      return c;
    }
    const fromFactor = UNITS[cat]?.[from] || 1;
    const toFactor = UNITS[cat]?.[to] || 1;
    return (x * fromFactor) / toFactor;
  };

  const pick = (c: string) => {
    setCat(c);
    const k = Object.keys(UNITS[c] || {});
    setFrom(k[0]);
    setTo(k[1] || k[0]);
  };

  const r = convert();

  return (
    <div className="max-w-md space-y-4">
      <div>
        <label className="label" htmlFor="cat">Measurement Type</label>
        <select id="cat" className="field" value={cat} onChange={(e) => pick(e.target.value)}>
          {Object.keys(UNITS).map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </select>
      </div>

      <Num label="Value to Convert" value={val} onChange={(e) => setVal(e.target.value)} />

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="from">From</label>
          <select id="from" className="field" value={from} onChange={(e) => setFrom(e.target.value)}>
            {keys.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="to">To</label>
          <select id="to" className="field" value={to} onChange={(e) => setTo(e.target.value)}>
            {keys.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>
      </div>

      <Result>
        <div className="text-xs text-haze mb-1">Converted Value</div>
        <div className="text-2xl sm:text-3xl font-light text-ember">
          {val !== "" && Number.isFinite(r) ? +r.toFixed(6) : "–"}{" "}
          <span className="text-sm font-normal text-stone-200">{to}</span>
        </div>
      </Result>
    </div>
  );
}
