import React from "react";

export const ADSTERRA_DIRECT_LINK_URL = "https://araplhn.org/4/9106ac8fa9eaf832b1fa2df5a88bb5d4";

interface AdsterraDirectLinkProps {
  label?: string;
  className?: string;
  variant?: "button" | "badge" | "card";
  target?: string;
}

export function openAdsterraDirectLink() {
  if (typeof window !== "undefined") {
    window.open(ADSTERRA_DIRECT_LINK_URL, "_blank", "noopener,noreferrer");
  }
}

export default function AdsterraDirectLink({
  label = "✨ Explore Sponsored Partner Tools & Perks",
  className = "",
  variant = "button",
  target = "_blank",
}: AdsterraDirectLinkProps) {
  if (variant === "badge") {
    return (
      <a
        href={ADSTERRA_DIRECT_LINK_URL}
        target={target}
        rel="noopener noreferrer"
        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 transition-all hover:scale-105 ${className}`}
      >
        <span className="animate-pulse">⚡</span>
        <span>{label}</span>
        <span className="text-[10px] opacity-75">↗</span>
      </a>
    );
  }

  if (variant === "card") {
    return (
      <a
        href={ADSTERRA_DIRECT_LINK_URL}
        target={target}
        rel="noopener noreferrer"
        className={`group block p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-stone-900 to-amber-900/10 border border-amber-500/20 hover:border-amber-500/40 transition-all hover:shadow-lg ${className}`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-lg">
              🎁
            </div>
            <div>
              <div className="text-xs uppercase tracking-wider text-amber-400 font-semibold">Special Offer</div>
              <div className="text-sm font-medium text-stone-200 group-hover:text-white transition">{label}</div>
            </div>
          </div>
          <span className="text-xs font-semibold px-3 py-1.5 rounded-lg bg-amber-500 text-stone-950 group-hover:bg-amber-400 transition">
            Visit ↗
          </span>
        </div>
      </a>
    );
  }

  // Default button variant
  return (
    <a
      href={ADSTERRA_DIRECT_LINK_URL}
      target={target}
      rel="noopener noreferrer"
      className={`btn2 flex items-center justify-center gap-2 py-2.5 px-4 text-xs sm:text-sm font-medium text-amber-200 border-amber-500/30 hover:border-amber-400 hover:bg-amber-500/10 transition group text-center cursor-pointer ${className}`}
    >
      <span className="text-amber-400 group-hover:scale-110 transition">⚡</span>
      <span>{label}</span>
      <span className="text-xs text-amber-400/80 group-hover:translate-x-0.5 transition">↗</span>
    </a>
  );
}
