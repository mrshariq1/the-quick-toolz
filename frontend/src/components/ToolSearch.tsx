import React, { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { TOOLS } from "../tools/index";

export default function ToolSearch() {
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const nav = useNavigate();

  const query = q.trim().toLowerCase();
  const hits = query
    ? TOOLS.filter((t) => (t.name + " " + t.desc + " " + t.cat).toLowerCase().includes(query)).slice(0, 6)
    : [];

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div ref={containerRef} className="relative mx-auto mt-7 sm:mt-9 max-w-xl text-left w-full">
      <form
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (hits[0]) {
            nav(`/tools/${hits[0].id}`);
            setOpen(false);
          }
        }}
        className="relative"
      >
        <label htmlFor="hero-search" className="sr-only">
          Search tools
        </label>
        <div className="relative flex items-center">
          <span className="absolute left-4 sm:left-5 text-haze text-lg pointer-events-none">🔍</span>
          <input
            id="hero-search"
            className="field !rounded-full !bg-white/10 !py-3.5 sm:!py-4 pl-11 sm:pl-12 pr-12 text-sm sm:text-base backdrop-blur shadow-xl border-white/15 focus:border-ember"
            placeholder="Search all 37 tools (e.g. compress, pdf, qr, currency)..."
            autoComplete="off"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setOpen(true);
            }}
            onFocus={() => setOpen(true)}
          />
          {q && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => {
                setQ("");
                setOpen(false);
              }}
              className="absolute right-4 text-haze hover:text-white p-1 rounded-full text-xs"
            >
              ✕
            </button>
          )}
        </div>
      </form>

      {open && q.trim() && (
        <ul className="glass absolute inset-x-0 top-full z-30 mt-2 overflow-hidden !rounded-2xl !bg-[#120f0d]/98 p-2 shadow-2xl border border-white/15 max-h-80 overflow-y-auto">
          {hits.length ? (
            hits.map((t) => (
              <li key={t.id}>
                <Link
                  to={`/tools/${t.id}`}
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 transition hover:bg-white/10"
                >
                  <span className="w-7 text-center text-xl shrink-0">{t.icon}</span>
                  <div className="min-w-0 flex-1">
                    <span className="block font-medium text-stone-100 text-sm truncate">{t.name}</span>
                    <span className="block text-xs text-haze truncate">{t.desc}</span>
                  </div>
                  <span className="ml-2 shrink-0 rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[11px] text-haze">
                    {t.cat}
                  </span>
                </Link>
              </li>
            ))
          ) : (
            <li className="px-4 py-4 text-sm text-center text-haze">
              No tool matches “{q}”. Try another term or browse categories below.
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
