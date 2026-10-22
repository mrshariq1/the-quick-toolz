import React, { useState } from "react";
import { PDFDocument } from "pdf-lib";
import { download, kb } from "../lib/utils";
import { ErrorText } from "../components/ui";

export function PdfMerge() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const move = (i: number, d: number) =>
    setFiles((f) => {
      const a = [...f];
      const j = i + d;
      if (j < 0 || j >= a.length) return a;
      [a[i], a[j]] = [a[j], a[i]];
      return a;
    });

  async function merge() {
    if (files.length < 2) return;
    setBusy(true);
    setErr("");
    try {
      const out = await PDFDocument.create();
      for (const f of files) {
        const src = await PDFDocument.load(await f.arrayBuffer());
        const pages = await out.copyPages(src, src.getPageIndices());
        pages.forEach((p) => out.addPage(p));
      }
      const bytes = await out.save();
      download(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), "merged.pdf");
    } catch {
      setErr("One of the files couldn’t be read. Check that every file is a valid, unlocked PDF.");
    }
    setBusy(false);
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div>
        <label className="label" htmlFor="pdfs">Choose two or more PDFs</label>
        <input
          id="pdfs"
          className="field file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-ember file:text-white hover:file:opacity-90 cursor-pointer"
          type="file"
          accept="application/pdf"
          multiple
          onChange={(e) => {
            if (e.target.files) setFiles([...files, ...Array.from(e.target.files)]);
          }}
        />
      </div>

      {files.length > 0 && (
        <ul className="mt-4 space-y-2 max-h-72 overflow-y-auto pr-1">
          {files.map((f, i) => (
            <li
              key={i}
              className="glass flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 !rounded-2xl px-4 py-2.5 text-sm"
            >
              <div className="flex items-center gap-2 min-w-0 pr-2">
                <span className="font-mono text-xs text-ember font-bold">{i + 1}</span>
                <span className="truncate max-w-[200px] sm:max-w-xs">{f.name}</span>
                <span className="text-xs text-haze shrink-0">({kb(f.size)})</span>
              </div>
              <div className="flex shrink-0 items-center gap-1.5 ml-auto">
                <button
                  type="button"
                  aria-label="Move up"
                  disabled={i === 0}
                  className="rounded-lg p-1.5 bg-white/5 hover:bg-white/10 disabled:opacity-30"
                  onClick={() => move(i, -1)}
                >
                  ↑
                </button>
                <button
                  type="button"
                  aria-label="Move down"
                  disabled={i === files.length - 1}
                  className="rounded-lg p-1.5 bg-white/5 hover:bg-white/10 disabled:opacity-30"
                  onClick={() => move(i, 1)}
                >
                  ↓
                </button>
                <button
                  type="button"
                  aria-label="Remove"
                  className="rounded-lg p-1.5 bg-red-500/10 text-red-400 hover:bg-red-500/20"
                  onClick={() => setFiles(files.filter((_, j) => j !== i))}
                >
                  ✕
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="pt-2">
        <button
          className="btn w-full sm:w-auto"
          disabled={files.length < 2 || busy}
          onClick={merge}
        >
          {busy ? "Merging…" : files.length < 2 ? "Add at least 2 PDFs" : "Merge and download"}
        </button>
      </div>
      <ErrorText>{err}</ErrorText>
    </div>
  );
}

function parseRanges(str: string, max: number): number[] | null {
  const pages = new Set<number>();
  for (const part of str.split(",").map((x) => x.trim()).filter(Boolean)) {
    const m = part.match(/^(\d+)(?:\s*-\s*(\d+))?$/);
    if (!m) return null;
    const a = +m[1];
    const b = +(m[2] || m[1]);
    if (a < 1 || b < a || b > max) return null;
    for (let i = a; i <= b; i++) pages.add(i - 1);
  }
  return pages.size ? [...pages].sort((x, y) => x - y) : null;
}

export function PdfSplit() {
  const [file, setFile] = useState<File | null>(null);
  const [count, setCount] = useState(0);
  const [range, setRange] = useState("1");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function pick(f?: File | null) {
    setErr("");
    setFile(null);
    if (!f) return;
    try {
      const d = await PDFDocument.load(await f.arrayBuffer());
      setCount(d.getPageCount());
      setFile(f);
    } catch {
      setErr("That file couldn’t be read. Please use a valid, unlocked PDF.");
    }
  }

  async function split() {
    if (!file) return;
    const idx = parseRanges(range, count);
    if (!idx) return setErr(`Enter page numbers between 1 and ${count}, like "1-3, 5".`);
    setBusy(true);
    setErr("");
    try {
      const src = await PDFDocument.load(await file.arrayBuffer());
      const out = await PDFDocument.create();
      const copied = await out.copyPages(src, idx);
      copied.forEach((p) => out.addPage(p));
      const bytes = await out.save();
      download(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), "extracted.pdf");
    } catch {
      setErr("Couldn’t extract those pages from the PDF.");
    }
    setBusy(false);
  }

  return (
    <div className="max-w-xl space-y-4">
      <div>
        <label className="label" htmlFor="sp">Choose a PDF file</label>
        <input
          id="sp"
          className="field file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-ember file:text-white hover:file:opacity-90 cursor-pointer"
          type="file"
          accept="application/pdf"
          onChange={(e) => pick(e.target.files?.[0])}
        />
      </div>

      {file && (
        <div className="glass p-5 space-y-3 !rounded-2xl">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium truncate max-w-xs">{file.name}</span>
            <span className="text-ember font-semibold">{count} pages</span>
          </div>
          <div>
            <label className="label" htmlFor="rg">Pages to keep (e.g. 1-3, 5)</label>
            <input
              id="rg"
              className="field"
              value={range}
              onChange={(e) => setRange(e.target.value)}
              placeholder="1-3, 5"
            />
          </div>
          <button
            className="btn w-full"
            disabled={busy}
            onClick={split}
          >
            {busy ? "Working…" : "Extract and download"}
          </button>
        </div>
      )}
      <ErrorText>{err}</ErrorText>
    </div>
  );
}

export function ImagesToPdf() {
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const toPng = (f: File): Promise<{ buf: ArrayBuffer; w: number; h: number }> =>
    new Promise((res, rej) => {
      const i = new Image();
      i.onload = () => {
        const c = document.createElement("canvas");
        c.width = i.width;
        c.height = i.height;
        const ctx = c.getContext("2d");
        if (!ctx) return rej(new Error("Canvas context failed"));
        ctx.drawImage(i, 0, 0);
        c.toBlob((b) => {
          if (!b) return rej(new Error("Failed to create blob"));
          b.arrayBuffer().then((buf) => res({ buf, w: i.width, h: i.height }));
        }, "image/png");
      };
      i.onerror = rej;
      i.src = URL.createObjectURL(f);
    });

  async function make() {
    if (!files.length) return;
    setBusy(true);
    setErr("");
    try {
      const out = await PDFDocument.create();
      for (const f of files) {
        const { buf, w, h } = await toPng(f);
        const img = await out.embedPng(buf);
        out.addPage([w, h]).drawImage(img, { x: 0, y: 0, width: w, height: h });
      }
      const bytes = await out.save();
      download(new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }), "images.pdf");
    } catch {
      setErr("One of the files isn’t a readable image. Please ensure valid PNG or JPG files.");
    }
    setBusy(false);
  }

  return (
    <div className="max-w-xl space-y-4">
      <div>
        <label className="label" htmlFor="im">Choose images (in page order)</label>
        <input
          id="im"
          className="field file:mr-3 file:py-1 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-ember file:text-white hover:file:opacity-90 cursor-pointer"
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => {
            if (e.target.files) setFiles([...files, ...Array.from(e.target.files)]);
          }}
        />
      </div>

      {files.length > 0 && (
        <ul className="mt-4 space-y-2 max-h-60 overflow-y-auto pr-1">
          {files.map((f, i) => (
            <li
              key={i}
              className="glass flex items-center justify-between gap-3 !rounded-2xl px-4 py-2 text-sm"
            >
              <span className="truncate">
                {i + 1}. {f.name} <span className="text-xs text-haze">({kb(f.size)})</span>
              </span>
              <button
                type="button"
                aria-label="Remove"
                className="text-red-400 hover:text-red-300 p-1"
                onClick={() => setFiles(files.filter((_, j) => j !== i))}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="pt-2">
        <button
          className="btn w-full sm:w-auto"
          disabled={!files.length || busy}
          onClick={make}
        >
          {busy ? "Creating PDF…" : `Create PDF (${files.length} images)`}
        </button>
      </div>
      <ErrorText>{err}</ErrorText>
    </div>
  );
}
