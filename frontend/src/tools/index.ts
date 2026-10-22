import React, { lazy } from "react";

export interface ToolDef {
  id: string;
  name: string;
  cat: string;
  icon: string;
  desc: string;
  where: "browser" | "server";
  Component: React.ComponentType;
}

// All 37 tools
const rawTools: [string, string, string, string, string, () => Promise<{ default: React.ComponentType }>, "browser" | "server"][] = [
  ["image-enhancer", "Image Enhancer", "Image", "✨", "Brighten, sharpen, denoise and upscale photos up to 4K.", () => import("./ImageEnhancer"), "browser"],
  ["image-compressor", "Image Compressor", "Image", "🗜️", "Shrink file size while keeping crisp detail.", () => import("./ImageTools").then((m) => ({ default: m.Compress })), "browser"],
  ["image-resizer", "Image Resizer", "Image", "📐", "Set exact width and height in pixels.", () => import("./ImageTools").then((m) => ({ default: m.Resize })), "browser"],
  ["image-converter", "Image Converter", "Image", "🔄", "Convert between JPG, PNG and WebP formats.", () => import("./ImageTools").then((m) => ({ default: m.Convert })), "browser"],
  ["pdf-merge", "PDF Merger", "PDF", "📄", "Combine multiple PDF documents into one.", () => import("./PdfTools").then((m) => ({ default: m.PdfMerge })), "browser"],
  ["pdf-split", "PDF Splitter", "PDF", "✂️", "Extract specific pages from a PDF.", () => import("./PdfTools").then((m) => ({ default: m.PdfSplit })), "browser"],
  ["image-to-pdf", "Image to PDF", "PDF", "🖼️", "Turn photos and images into a single PDF.", () => import("./PdfTools").then((m) => ({ default: m.ImagesToPdf })), "browser"],
  ["ai-image", "AI Image Generator", "AI", "🎨", "Describe any picture and get custom AI artwork.", () => import("./AiImage").then((m) => ({ default: m.AiImage })), "server"],
  ["ai-enhance", "AI Image Enhancer", "AI", "🪄", "Sharper, cleaner, restored photos with AI.", () => import("./AiEnhance").then((m) => ({ default: m.AiEnhance })), "server"],
  ["ai-summarizer", "AI Summarizer", "AI", "🧠", "Condense long articles and notes into key points.", () => import("./AiText").then((m) => ({ default: m.Summarize })), "server"],
  ["ai-paraphraser", "AI Paraphraser", "AI", "🔁", "Rewrite text with fresh wording and tone.", () => import("./AiText").then((m) => ({ default: m.Paraphrase })), "server"],
  ["grammar-fixer", "Grammar Fixer", "AI", "✅", "Fix spelling, grammar and punctuation mistakes.", () => import("./AiText").then((m) => ({ default: m.Grammar })), "server"],
  ["translator", "Translator", "AI", "🌐", "Translate text accurately across languages.", () => import("./AiText").then((m) => ({ default: m.Translator })), "server"],
  ["word-counter", "Word Counter", "Text", "📝", "Count words, characters, and reading time.", () => import("./TextTools").then((m) => ({ default: m.Words })), "browser"],
  ["case-converter", "Case Converter", "Text", "Aa", "UPPER, lower, Title, camelCase, snake_case.", () => import("./TextUtils").then((m) => ({ default: m.CaseConverter })), "browser"],
  ["line-tools", "Line Tools", "Text", "☰", "Remove duplicates, sort A-Z, and reverse lines.", () => import("./TextUtils").then((m) => ({ default: m.LineTools })), "browser"],
  ["slug-generator", "Slug Generator", "Text", "🔗", "Turn article titles into clean URL slugs.", () => import("./TextUtils").then((m) => ({ default: m.Slug })), "browser"],
  ["lorem-ipsum", "Lorem Ipsum Generator", "Text", "¶", "Generate placeholder paragraphs instantly.", () => import("./TextUtils").then((m) => ({ default: m.Lorem })), "browser"],
  ["json-formatter", "JSON Formatter", "Developer", "{ }", "Format, validate, beautify and minify JSON.", () => import("./TextTools").then((m) => ({ default: m.Json })), "browser"],
  ["base64", "Base64 Encoder", "Developer", "64", "Encode and decode Base64 strings safely.", () => import("./TextUtils").then((m) => ({ default: m.Base64 })), "browser"],
  ["url-encoder", "URL Encoder", "Developer", "%", "Encode and decode special URL characters.", () => import("./TextUtils").then((m) => ({ default: m.UrlCode })), "browser"],
  ["hash-generator", "Hash Generator", "Developer", "#", "SHA-1, SHA-256 and SHA-512 hashes.", () => import("./TextUtils").then((m) => ({ default: m.Hash })), "browser"],
  ["uuid-generator", "UUID Generator", "Developer", "ID", "Generate cryptographically unique UUIDs.", () => import("./TextUtils").then((m) => ({ default: m.Uuid })), "browser"],
  ["color-converter", "Color Converter", "Developer", "🎨", "HEX, RGB and HSL values in real-time sync.", () => import("./TextUtils").then((m) => ({ default: m.Color })), "browser"],
  ["timestamp", "Timestamp Converter", "Developer", "⏱️", "Unix epoch timestamp to human date and back.", () => import("./TextUtils").then((m) => ({ default: m.Timestamp })), "browser"],
  ["percentage", "Percentage Calculator", "Calculators", "％", "Three everyday percentage calculation tools.", () => import("./MathTools").then((m) => ({ default: m.Percent })), "browser"],
  ["bmi", "BMI Calculator", "Calculators", "⚖️", "Body mass index & health category estimator.", () => import("./MathTools").then((m) => ({ default: m.Bmi })), "browser"],
  ["age-calculator", "Age Calculator", "Calculators", "🎂", "Exact age in years, months, days and next birthday.", () => import("./Calcs").then((m) => ({ default: m.Age })), "browser"],
  ["emi-calculator", "Loan EMI Calculator", "Calculators", "🏦", "Monthly loan payment, total interest & schedule.", () => import("./Calcs").then((m) => ({ default: m.Emi })), "browser"],
  ["discount", "Discount Calculator", "Calculators", "🏷️", "Calculate savings and final price after discount.", () => import("./Calcs").then((m) => ({ default: m.Discount })), "browser"],
  ["tip", "Tip Calculator", "Calculators", "🍽️", "Tip percentage and split the bill between diners.", () => import("./Calcs").then((m) => ({ default: m.Tip })), "browser"],
  ["date-difference", "Date Difference", "Calculators", "📅", "Exact days and weeks between two calendar dates.", () => import("./Calcs").then((m) => ({ default: m.DateDiff })), "browser"],
  ["unit-converter", "Unit Converter", "Converters", "📏", "Length, weight and temperature conversions.", () => import("./MathTools").then((m) => ({ default: m.Units })), "browser"],
  ["currency", "Currency Converter", "Converters", "💱", "Live exchange rates between world currencies.", () => import("./Live").then((m) => ({ default: m.Currency })), "server"],
  ["qr-code", "QR Code Maker", "Everyday", "▦", "Turn links, text or contact info into QR code.", () => import("./Qr").then((m) => ({ default: m.Qr })), "server"],
  ["weather", "Weather", "Everyday", "⛅", "Current temperature and conditions for any city.", () => import("./Live").then((m) => ({ default: m.Weather })), "server"],
  ["dictionary", "Dictionary", "Everyday", "📖", "Definitions, phonetics and parts of speech.", () => import("./Live").then((m) => ({ default: m.Dictionary })), "server"],
  ["password-generator", "Password Generator", "Everyday", "🔐", "Generate strong, secure random passwords.", () => import("./TextTools").then((m) => ({ default: m.Password })), "browser"],
];

export const TOOLS: ToolDef[] = rawTools.map(([id, name, cat, icon, desc, importer, where]) => ({
  id,
  name,
  cat,
  icon,
  desc,
  where,
  Component: lazy(importer),
}));

export const CATS: string[] = Array.from(new Set(TOOLS.map((t) => t.cat)));

// Clean SEO URL Aliases Map (e.g. /tools/merge-pdf, /tools/ai-image-generator)
const TOOL_ALIASES: Record<string, string> = {
  "ai-image-generator": "ai-image",
  "image-generator": "ai-image",
  "merge-pdf": "pdf-merge",
  "pdf-merger": "pdf-merge",
  "split-pdf": "pdf-split",
  "pdf-splitter": "pdf-split",
  "images-to-pdf": "image-to-pdf",
  "ai-image-enhancer": "ai-enhance",
  "ai-photo-enhancer": "ai-enhance",
  "photo-enhancer": "image-enhancer",
  "compress-image": "image-compressor",
  "resize-image": "image-resizer",
  "convert-image": "image-converter",
  "summarizer": "ai-summarizer",
  "paraphraser": "ai-paraphraser",
  "qr-generator": "qr-code",
  "make-qr-code": "qr-code",
};

export const byId = (id?: string) => {
  if (!id) return undefined;
  const normalized = id.toLowerCase().trim();
  const resolvedId = TOOL_ALIASES[normalized] || normalized;
  return TOOLS.find((t) => t.id === resolvedId || t.id === normalized);
};
