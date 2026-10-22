import React, { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { TOOLS, ToolDef } from "../tools/index";
import { BLOG_POSTS, BlogPost } from "../lib/blogData";

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [q, setQ] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  const nav = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setQ("");
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        if (isOpen) {
          onClose();
        } else {
          // Trigger open via custom event or prop
          window.dispatchEvent(new Event("tqt_open_command_palette"));
        }
      }
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const query = q.trim().toLowerCase();

  const matchingTools: ToolDef[] = query
    ? TOOLS.filter((t) => (t.name + " " + t.desc + " " + t.cat).toLowerCase().includes(query)).slice(0, 5)
    : TOOLS.slice(0, 6);

  const matchingBlogs: BlogPost[] = query
    ? BLOG_POSTS.filter((b) => (b.title + " " + b.excerpt + " " + b.category).toLowerCase().includes(query)).slice(0, 3)
    : BLOG_POSTS.slice(0, 2);

  const handleSelect = (url: string) => {
    nav(url);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-150">
      <div
        className="glass w-full max-w-2xl !rounded-3xl border border-white/20 bg-[#120f0d]/98 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search header */}
        <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
          <span className="text-xl text-ember">🔍</span>
          <input
            ref={inputRef}
            type="text"
            className="w-full bg-transparent text-stone-100 placeholder:text-haze outline-none text-base sm:text-lg"
            placeholder="Type to search all 37 tools or blog tutorials..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <kbd className="hidden sm:inline-block rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-haze font-mono">
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div className="max-h-[60vh] overflow-y-auto p-3 space-y-4">
          {/* Tools Section */}
          <div>
            <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-haze">
              Tools & Utilities ({matchingTools.length})
            </div>
            <div className="space-y-1 mt-1">
              {matchingTools.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelect(`/tools/${t.id}`)}
                  className="w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition hover:bg-white/10 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl w-7 text-center shrink-0">{t.icon}</span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-stone-100 truncate">{t.name}</div>
                      <div className="text-xs text-haze truncate">{t.desc}</div>
                    </div>
                  </div>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-haze shrink-0">
                    {t.cat}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Blogs Section */}
          {matchingBlogs.length > 0 && (
            <div className="border-t border-white/10 pt-3">
              <div className="px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-haze">
                Guides & Tutorials ({matchingBlogs.length})
              </div>
              <div className="space-y-1 mt-1">
                {matchingBlogs.map((b) => (
                  <button
                    key={b.slug}
                    type="button"
                    onClick={() => handleSelect(`/blog/${b.slug}`)}
                    className="w-full flex items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition hover:bg-white/10 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xl w-7 text-center shrink-0">{b.icon}</span>
                      <div className="min-w-0">
                        <div className="text-sm font-medium text-stone-100 truncate">{b.title}</div>
                        <div className="text-xs text-haze truncate">{b.excerpt}</div>
                      </div>
                    </div>
                    <span className="text-xs text-ember shrink-0">Read →</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {!matchingTools.length && !matchingBlogs.length && (
            <div className="text-center py-10 text-haze text-sm">
              No tools or articles found for “{q}”.
            </div>
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="border-t border-white/10 px-5 py-2.5 bg-black/40 flex items-center justify-between text-[11px] text-haze">
          <div className="flex items-center gap-3">
            <span>Navigation: <strong>Click or Tab</strong></span>
            <span>Close: <strong>Esc</strong></span>
          </div>
          <span>37 Tools • Free & Private</span>
        </div>
      </div>
    </div>
  );
}
