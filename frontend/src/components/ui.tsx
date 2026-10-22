import React from "react";

interface RangeProps {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (val: number) => void;
  unit?: string;
}

export const Range: React.FC<RangeProps> = ({ label, value, min, max, onChange, unit = "" }) => (
  <label className="mb-4 block text-sm select-none">
    <div className="flex justify-between items-center mb-1.5 text-haze">
      <span className="font-medium text-stone-200">{label}</span>
      <span className="font-mono text-xs text-ember font-semibold bg-ember/10 px-2 py-0.5 rounded-full">{value}{unit}</span>
    </div>
    <input
      type="range"
      className="w-full accent-ember cursor-pointer h-2 bg-white/10 rounded-lg appearance-none touch-pan-x"
      min={min}
      max={max}
      value={value}
      onChange={(e) => onChange(+e.target.value)}
    />
  </label>
);

interface NumProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Num: React.FC<NumProps> = ({ label, className = "", ...p }) => (
  <label className="block w-full">
    {label && <span className="label font-medium">{label}</span>}
    <input
      type="number"
      inputMode="decimal"
      className={`field text-base sm:text-sm ${className}`}
      {...p}
    />
  </label>
);

export const Result: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = "",
}) => (
  <div className={`glass p-4 sm:p-5 text-xl sm:text-2xl font-light leading-snug break-words ${className}`}>
    {children}
  </div>
);

export const ErrorText: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  if (!children) return null;
  return (
    <div role="alert" className="mt-3 flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-xs sm:text-sm text-red-300">
      <span className="font-bold text-red-400">⚠️</span>
      <span className="leading-relaxed">{children}</span>
    </div>
  );
};
