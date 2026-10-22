import React, { useState } from "react";

interface CompareProps {
  before: string;
  after: string;
}

export default function Compare({ before, after }: CompareProps) {
  const [p, setP] = useState(50);

  return (
    <div className="relative select-none overflow-hidden rounded-2xl bg-black shadow-2xl border border-white/10">
      <img src={before} alt="Original" className="block w-full max-h-[520px] object-contain mx-auto" draggable="false" />
      <img
        src={after}
        alt="Improved"
        className="absolute inset-0 h-full w-full object-contain mx-auto"
        style={{ clipPath: `inset(0 0 0 ${p}%)` }}
        draggable="false"
      />
      <div className="pointer-events-none absolute inset-y-0 w-0.5 bg-white shadow-[0_0_10px_rgba(255,255,255,0.8)]" style={{ left: p + "%" }}>
        <span
          className="absolute top-1/2 -ml-4 -mt-4 grid h-8 w-8 place-items-center rounded-full bg-white text-xs font-bold text-stone-900 shadow-xl"
          aria-hidden="true"
        >
          ↔
        </span>
      </div>
      <span className="absolute left-3 top-3 rounded-full bg-black/70 backdrop-blur px-3 py-1 text-xs text-white border border-white/10">
        Before
      </span>
      <span className="absolute right-3 top-3 rounded-full bg-ember px-3 py-1 text-xs text-white font-medium shadow-md">
        After
      </span>
      <input
        type="range"
        min="0"
        max="100"
        value={p}
        onChange={(e) => setP(+e.target.value)}
        aria-label="Compare before and after"
        className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
      />
    </div>
  );
}
