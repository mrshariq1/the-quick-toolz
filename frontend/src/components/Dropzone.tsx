import React, { useRef, useState } from "react";

interface DropzoneProps {
  onFile: (file: File) => void;
  accept?: string;
  label?: string;
  hint?: string;
}

export default function Dropzone({
  onFile,
  accept = "image/*",
  label = "Drop an image here or click to choose",
  hint,
}: DropzoneProps) {
  const [over, setOver] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const open = () => inputRef.current && inputRef.current.click();

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      }}
      onDragOver={(e) => {
        e.preventDefault();
        setOver(true);
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setOver(false);
        const f = e.dataTransfer.files[0];
        if (f) onFile(f);
      }}
      className={`grid cursor-pointer place-items-center rounded-3xl border-2 border-dashed p-8 text-center transition ${
        over
          ? "border-ember bg-ember/15 scale-[1.01]"
          : "border-white/15 hover:border-ember/60 hover:bg-white/[0.03]"
      }`}
    >
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="sr-only"
        tabIndex={-1}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onFile(file);
        }}
      />
      <div>
        <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-ember/15 text-xl text-ember shadow-md shadow-ember/20" aria-hidden="true">
          ↑
        </div>
        <p className="mt-3 font-medium text-stone-200 text-sm sm:text-base">{label}</p>
        {hint && <p className="mt-1 text-xs text-haze">{hint}</p>}
      </div>
    </div>
  );
}
