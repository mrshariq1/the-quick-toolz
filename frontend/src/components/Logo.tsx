import React from "react";
import { Link } from "react-router-dom";

export const Logo = ({ className = "" }: { className?: string }) => {
  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 font-semibold tracking-tight shrink-0 select-none hover:opacity-95 transition-opacity group ${className}`}>
      <svg
        className="h-9 w-9 shrink-0 drop-shadow-[0_0_14px_rgba(255,90,31,0.6)] group-hover:scale-105 transition-transform duration-300"
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="sparkGrad" x1="0" y1="0" x2="40" y2="40" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ff7a3f" />
            <stop offset="0.5" stopColor="#ff5a1f" />
            <stop offset="1" stopColor="#d93d04" />
          </linearGradient>
          <linearGradient id="glowGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
            <stop stopColor="#ff9f68" stopOpacity="0.4" />
            <stop offset="1" stopColor="#ff5a1f" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ambient Glow Box */}
        <rect x="3" y="3" width="34" height="34" rx="10" fill="url(#glowGrad)" />

        {/* Outer Q Ring (Subtle Letter Q shape) */}
        <path
          d="M20 7C12.82 7 7 12.82 7 20C7 27.18 12.82 33 20 33C23.8 33 27.2 31.38 29.6 28.8L33.5 32.7"
          stroke="url(#sparkGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Inner Glowing Spark / Lightning Bolt (Speed & AI) */}
        <path
          d="M18 12L13.5 21H20.5L16.5 28L26.5 17H19.5L23.5 12H18Z"
          fill="url(#sparkGrad)"
          stroke="#ffffff"
          strokeWidth="1"
          strokeLinejoin="round"
        />
      </svg>
      <span className="font-bold tracking-tight text-stone-900 dark:text-stone-100 text-base sm:text-lg">
        The Quick <span className="text-ember font-light">Toolz</span>
      </span>
    </Link>
  );
};
