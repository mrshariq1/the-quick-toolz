import React, { useState } from "react";
import { Result } from "../components/ui";

interface FieldDef {
  k: string;
  l: string;
  def?: string;
  t?: string;
  placeholder?: string;
}

interface CalcProps {
  fields: FieldDef[];
  out: (v: Record<string, string>) => [string, string][] | null;
  hint: string;
}

function Calc({ fields, out, hint }: CalcProps) {
  const [v, setV] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.k, f.def ?? ""]))
  );
  const rows = out(v);

  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="space-y-4">
        {fields.map((f) => (
          <label key={f.k} className="block">
            <span className="label">{f.l}</span>
            <input
              className="field"
              type={f.t || "number"}
              inputMode={f.t ? undefined : "decimal"}
              placeholder={f.placeholder}
              min="0"
              value={v[f.k]}
              onChange={(e) => setV({ ...v, [f.k]: e.target.value })}
            />
          </label>
        ))}
      </div>
      <div className="space-y-3">
        {rows ? (
          rows.map(([l, x]) => (
            <Result key={l}>
              <div className="text-xs text-haze mb-1">{l}</div>
              <div className="mt-1 break-words font-medium text-stone-100">{x}</div>
            </Result>
          ))
        ) : (
          <Result className="!text-sm text-haze">{hint}</Result>
        )}
      </div>
    </div>
  );
}

const money = (n: number) => n.toLocaleString(undefined, { maximumFractionDigits: 2 });
const days = (a: Date, b: Date) => Math.round((b.getTime() - a.getTime()) / 864e5);

export const Age = () => (
  <Calc
    hint="Select your birth date on the left to calculate your exact age."
    fields={[{ k: "dob", l: "Date of birth", t: "date" }]}
    out={({ dob }) => {
      if (!dob) return null;
      const b = new Date(dob);
      const n = new Date();
      if (isNaN(b.getTime())) return null;
      if (b > n) return [["Notice", "Date of birth cannot be in the future."]];

      let y = n.getFullYear() - b.getFullYear();
      let m = n.getMonth() - b.getMonth();
      let d = n.getDate() - b.getDate();
      if (d < 0) {
        m--;
        d += new Date(n.getFullYear(), n.getMonth(), 0).getDate();
      }
      if (m < 0) {
        y--;
        m += 12;
      }

      let next = new Date(n.getFullYear(), b.getMonth(), b.getDate());
      if (next < new Date(n.toDateString())) {
        next.setFullYear(n.getFullYear() + 1);
      }

      return [
        ["Current Exact Age", `${y} years, ${m} months, ${d} days`],
        ["Total Days Lived", `${money(days(b, n))} days`],
        ["Next Birthday In", `${days(new Date(n.toDateString()), next)} days`],
      ];
    }}
  />
);

export const Emi = () => (
  <Calc
    hint="Enter the principal loan amount, annual interest rate, and tenure."
    fields={[
      { k: "p", l: "Loan Amount ($ / ₹)", def: "50000", placeholder: "e.g. 50000" },
      { k: "r", l: "Annual Interest Rate (%)", def: "9.5", placeholder: "e.g. 9.5" },
      { k: "y", l: "Loan Term (Years)", def: "5", placeholder: "e.g. 5" },
    ]}
    out={({ p, r, y }) => {
      const numP = +p;
      const numY = +y;
      const i = +r / 1200;
      const n = numY * 12;
      if (!(numP > 0 && n > 0 && +r >= 0)) return null;

      const emi = i ? (numP * i * (1 + i) ** n) / ((1 + i) ** n - 1) : numP / n;
      const totalPayment = emi * n;
      const totalInterest = totalPayment - numP;

      return [
        ["Monthly EMI Payment", `$${money(emi)}`],
        ["Total Interest Payable", `$${money(totalInterest)}`],
        ["Total Payment (Principal + Interest)", `$${money(totalPayment)}`],
      ];
    }}
  />
);

export const Discount = () => (
  <Calc
    hint="Enter original price and discount percentage."
    fields={[
      { k: "p", l: "Original Price", placeholder: "100" },
      { k: "d", l: "Discount Percentage (%)", def: "20" },
    ]}
    out={({ p, d }) => {
      const numP = +p;
      const numD = +d;
      if (!numP || isNaN(numD)) return null;
      const saved = (numP * numD) / 100;
      const finalPrice = numP - saved;
      return [
        ["Amount You Save", `$${money(saved)}`],
        ["Final Discounted Price", `$${money(finalPrice)}`],
      ];
    }}
  />
);

export const Tip = () => (
  <Calc
    hint="Enter bill amount and number of diners."
    fields={[
      { k: "b", l: "Bill Amount", placeholder: "85.00" },
      { k: "t", l: "Tip Percentage (%)", def: "15" },
      { k: "n", l: "Number of People Sharing", def: "2" },
    ]}
    out={({ b, t, n }) => {
      const numB = +b;
      const numT = +t;
      const numN = +n;
      if (b === "" || !(numN >= 1) || isNaN(numB)) return null;
      const tip = (numB * numT) / 100;
      const tot = numB + tip;
      return [
        ["Tip Amount", `$${money(tip)}`],
        ["Total Bill (with Tip)", `$${money(tot)}`],
        ["Each Person Pays", `$${money(tot / numN)}`],
      ];
    }}
  />
);

export const DateDiff = () => (
  <Calc
    hint="Select start date and end date to see the difference."
    fields={[
      { k: "a", l: "From Date", t: "date" },
      { k: "b", l: "To Date", t: "date" },
    ]}
    out={({ a, b }) => {
      if (!a || !b) return null;
      const dateA = new Date(a);
      const dateB = new Date(b);
      if (isNaN(dateA.getTime()) || isNaN(dateB.getTime())) return null;
      const d = Math.abs(days(dateA, dateB));
      return [
        ["Total Days", `${money(d)} days`],
        ["Weeks & Days", `${Math.floor(d / 7)} weeks, ${d % 7} days`],
        ["Approximate Months", `${(d / 30.4375).toFixed(1)} months`],
      ];
    }}
  />
);
