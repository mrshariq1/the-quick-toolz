import React, { useState } from "react";
import { API } from "../lib/api";

export function Qr() {
  const [text, setText] = useState("https://thequicktoolz.com");
  const [size, setSize] = useState(300);
  const [shown, setShown] = useState("https://thequicktoolz.com");

  const src = shown
    ? `${API}/qr?text=${encodeURIComponent(shown)}&size=${size}`
    : "";

  return (
    <div className="grid gap-6 md:grid-cols-[340px_1fr]">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setShown(text.trim());
        }}
        className="space-y-4"
      >
        <div>
          <label className="label" htmlFor="t">Enter link or text</label>
          <textarea
            id="t"
            className="field h-28 text-sm"
            placeholder="https://example.com or any text"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </div>
        <div>
          <label className="label" htmlFor="s">Resolution (size)</label>
          <select id="s" className="field" value={size} onChange={(e) => setSize(+e.target.value)}>
            {[200, 300, 500, 800].map((n) => (
              <option key={n} value={n}>
                {n} × {n} px
              </option>
            ))}
          </select>
        </div>
        <button className="btn w-full" disabled={!text.trim()}>
          Generate QR code
        </button>
        {src && (
          <a
            className="btn2 w-full text-center block"
            href={src}
            download={`qrcode-${size}x${size}.png`}
            target="_blank"
            rel="noreferrer"
          >
            Download PNG
          </a>
        )}
      </form>

      <div className="glass flex min-h-[300px] sm:min-h-[360px] items-center justify-center p-6 overflow-hidden">
        {src ? (
          <div className="text-center space-y-3">
            <div className="inline-block rounded-2xl bg-white p-3 shadow-2xl">
              <img
                src={src}
                alt={`QR code for ${shown}`}
                className="max-h-[260px] max-w-full rounded-lg object-contain"
                onError={(e) => {
                  // Fallback to qrserver directly if proxy had issue
                  (e.target as HTMLImageElement).src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&margin=10&data=${encodeURIComponent(shown)}`;
                }}
              />
            </div>
            <p className="text-xs text-haze truncate max-w-xs mx-auto">{shown}</p>
          </div>
        ) : (
          <div className="text-center text-haze">
            <div className="text-4xl mb-2">▦</div>
            <p>Your generated QR code will appear here.</p>
          </div>
        )}
      </div>
    </div>
  );
}
