import React, { Suspense, useState, useEffect } from "react";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { TOOLS, CATS, byId, ToolDef } from "../tools/index";
import { isFavorite, toggleFavorite, addRecent, getFavorites } from "../lib/storage";
import AdBanner from "../components/AdBanner";
import SEO from "../components/SEO";

const Badge: React.FC<{ where: "browser" | "server" }> = ({ where }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
      where === "browser"
        ? "border-emerald-400/40 bg-emerald-500/10 text-emerald-300"
        : "border-amber-400/40 bg-amber-500/10 text-amber-300"
    }`}
  >
    <span className={`h-1.5 w-1.5 rounded-full ${where === "browser" ? "bg-emerald-400" : "bg-amber-400"}`} />
    {where === "browser" ? "Runs in your browser" : "Live API service"}
  </span>
);

function Detail({ cur }: { cur: ToolDef }) {
  const nav = useNavigate();
  const C = cur.Component;
  const related = TOOLS.filter((t) => t.cat === cur.cat && t.id !== cur.id);
  const [starred, setStarred] = useState(isFavorite(cur.id));
  const [copiedLink, setCopiedLink] = useState(false);

  useEffect(() => {
    addRecent(cur.id);
    setStarred(isFavorite(cur.id));
  }, [cur.id]);

  const handleToggleStar = () => {
    toggleFavorite(cur.id);
    setStarred(!starred);
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 pt-6 sm:pt-8 sm:px-6 lg:grid lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-8">
      <SEO
        title={`Free ${cur.name} Online - Fast & Private`}
        description={`Free online ${cur.name}: ${cur.desc} 100% private in your browser with zero limits.`}
        ogTitle={`Free ${cur.name} - The Quick Toolz`}
        ogDescription={`Use ${cur.name} directly in your browser: ${cur.desc}`}
      />
      {/* Sidebar for navigation */}
      <aside className="mb-6 lg:mb-0">
        <Link
          to="/tools"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm text-haze hover:text-white transition font-medium mb-3"
        >
          <span>←</span>
          <span>Back to all 37 tools</span>
        </Link>

        {/* Mobile tool selector dropdown */}
        <div className="lg:hidden mt-2">
          <label className="label text-xs" htmlFor="jump">
            Switch tool
          </label>
          <select
            id="jump"
            className="field text-sm"
            value={cur.id}
            onChange={(e) => nav(`/tools/${e.target.value}`)}
          >
            {CATS.map((c) => (
              <optgroup key={c} label={c}>
                {TOOLS.filter((t) => t.cat === c).map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        {/* Desktop sticky list of tools */}
        <nav
          aria-label="Category Tools"
          className="glass sticky top-24 mt-4 hidden max-h-[calc(100vh-8rem)] overflow-y-auto p-3 lg:block border-white/10"
        >
          {CATS.map((c) => (
            <div key={c} className="mb-4">
              <div className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-haze/80">
                {c}
              </div>
              <div className="space-y-0.5 mt-1">
                {TOOLS.filter((t) => t.cat === c).map((t) => (
                  <Link
                    key={t.id}
                    to={`/tools/${t.id}`}
                    aria-current={t.id === cur.id ? "page" : undefined}
                    className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                      t.id === cur.id
                        ? "bg-ember/20 text-white font-semibold border border-ember/30"
                        : "text-haze hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <span>{t.icon}</span>
                    <span className="truncate">{t.name}</span>
                  </Link>
                ))}
              </div>
            </div>
          ))}
        </nav>
      </aside>

      {/* Main active tool workspace */}
      <div className="min-w-0">
        <div className="glass p-5 sm:p-8 border-white/15 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-6 border-b border-white/10">
            <div>
              <div className="flex items-center gap-2.5">
                <span className="text-3xl sm:text-4xl">{cur.icon}</span>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-light text-stone-100 tracking-tight">
                  {cur.name}
                </h1>
                <button
                  type="button"
                  onClick={handleToggleStar}
                  className={`text-xl p-1.5 rounded-full transition ml-1 cursor-pointer ${
                    starred
                      ? "text-ember bg-ember/15 hover:bg-ember/25"
                      : "text-haze hover:text-white bg-white/5 hover:bg-white/10"
                  }`}
                  title={starred ? "Remove from Starred tools" : "Star and save to favorites"}
                >
                  {starred ? "★" : "☆"}
                </button>
              </div>
              <p className="mt-2 text-xs sm:text-sm text-haze leading-relaxed max-w-xl">
                {cur.desc}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-start">
              <Badge where={cur.where} />
              <button
                type="button"
                onClick={handleShare}
                className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-haze hover:text-white transition cursor-pointer"
                title="Copy share link"
              >
                {copiedLink ? "✓ Copied" : "🔗 Share"}
              </button>
            </div>
          </div>

          <div className="mt-6 sm:mt-8">
            <Suspense
              fallback={
                <div className="py-16 text-center text-haze space-y-2">
                  <div className="animate-spin text-2xl inline-block">⚡</div>
                  <p className="text-sm">Loading tool interface...</p>
                </div>
              }
            >
              <C key={cur.id} />
            </Suspense>
          </div>

          {/* AdSense Placement Slot */}
          <AdBanner slot="1234567890" className="mt-8" />
        </div>

        {/* Related tools */}
        {related.length > 0 && (
          <div className="mt-10 sm:mt-14">
            <h2 className="mb-4 text-lg sm:text-xl font-light text-stone-200">
              More tools in {cur.cat}
            </h2>
            <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
              {related.slice(0, 4).map((t) => (
                <Link
                  key={t.id}
                  to={`/tools/${t.id}`}
                  className="glass flex items-center gap-3 !rounded-2xl p-4 hover:border-ember/60 transition hover:bg-white/[0.06]"
                >
                  <span className="text-2xl">{t.icon}</span>
                  <div className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-stone-100 truncate">{t.name}</span>
                    <span className="block text-xs text-haze truncate">{t.desc}</span>
                  </div>
                  <span className="text-xs text-ember">→</span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ToolsPage() {
  const { id } = useParams();
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

  useEffect(() => {
    setFavoriteIds(getFavorites());
    const handler = () => setFavoriteIds(getFavorites());
    window.addEventListener("tqt_storage_update", handler);
    return () => window.removeEventListener("tqt_storage_update", handler);
  }, []);

  const cur = byId(id);
  if (cur) return <Detail cur={cur} />;

  const cat = params.get("cat") || "All";
  const query = q.trim().toLowerCase();

  const list = TOOLS.filter((t) => {
    let matchCat = false;
    if (cat === "All") matchCat = true;
    else if (cat === "Favorites") matchCat = favoriteIds.includes(t.id);
    else matchCat = t.cat === cat;

    const matchQuery =
      !query || (t.name + " " + t.desc + " " + t.cat).toLowerCase().includes(query);
    return matchCat && matchQuery;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:pt-14 sm:px-6">
      <SEO
        title="All 37+ Free Online Tools - PDF, AI, Image & Web Utilities"
        description="Browse all 37+ free tools: merge PDFs, enhance photos, generate AI art, compress images, and convert formats with zero signup."
        ogTitle="All 37+ Free Tools - The Quick Toolz"
        ogDescription="Fast, private web utilities for creators, developers, students, and professionals."
      />
      <div className="border-b border-white/10 pb-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-light tracking-tight text-stone-100">
              All 37 Tools
            </h1>
            <p className="mt-2 text-xs sm:text-sm text-haze">
              Showing {list.length} utilities. Fast, client-side private, and free forever.
            </p>
          </div>

          {/* View mode toggle */}
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <span className="text-xs text-haze">View:</span>
            <div className="flex rounded-full border border-white/10 bg-white/5 p-1">
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`rounded-full px-3 py-1 text-xs transition cursor-pointer ${
                  viewMode === "grid" ? "bg-ember text-white font-medium" : "text-haze hover:text-white"
                }`}
              >
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`rounded-full px-3 py-1 text-xs transition cursor-pointer ${
                  viewMode === "list" ? "bg-ember text-white font-medium" : "text-haze hover:text-white"
                }`}
              >
                List
              </button>
            </div>
          </div>
        </div>

        {/* Search Input */}
        <div className="mt-6 max-w-md">
          <input
            className="field text-sm"
            type="search"
            placeholder="Search tools by name, tag, or purpose..."
            aria-label="Search tools"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        {/* Category Filter Pills (Mobile friendly scrollable) */}
        <div className="-mx-4 mt-4 flex gap-1.5 sm:gap-2 overflow-x-auto px-4 pb-2 sm:mx-0 sm:flex-wrap sm:px-0 scrollbar-none">
          {["All", "Favorites", ...CATS].map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setParams(c === "All" ? {} : { cat: c })}
              aria-pressed={cat === c}
              className={`shrink-0 rounded-full border px-3 sm:px-4 py-1.5 text-xs sm:text-sm font-medium transition cursor-pointer ${
                cat === c
                  ? "border-ember bg-ember/20 text-white shadow-sm"
                  : "border-white/10 text-haze hover:border-white/30 hover:text-white"
              }`}
            >
              {c === "Favorites" ? `⭐ Pinned (${favoriteIds.length})` : c}
            </button>
          ))}
        </div>
      </div>

      {/* Grid or List of Tools */}
      {viewMode === "grid" ? (
        <div className="mt-8 grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((t) => {
            const isFav = favoriteIds.includes(t.id);
            return (
              <div
                key={t.id}
                className="glass group p-5 transition hover:border-ember/60 hover:bg-white/[0.06] flex flex-col justify-between relative"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <span className="text-3xl">{t.icon}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          toggleFavorite(t.id);
                        }}
                        className={`text-lg p-1 rounded-full transition cursor-pointer ${
                          isFav ? "text-ember" : "text-stone-500 hover:text-stone-300"
                        }`}
                        title={isFav ? "Unstar" : "Star tool"}
                      >
                        {isFav ? "★" : "☆"}
                      </button>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-medium border ${
                          t.where === "browser"
                            ? "border-emerald-500/30 text-emerald-300"
                            : "border-amber-500/30 text-amber-300"
                        }`}
                      >
                        {t.cat}
                      </span>
                    </div>
                  </div>
                  <Link to={`/tools/${t.id}`} className="block">
                    <div className="mt-5 font-semibold text-base text-stone-100 group-hover:text-ember transition">
                      {t.name}
                    </div>
                    <div className="mt-1 text-xs sm:text-sm text-haze leading-relaxed line-clamp-2">
                      {t.desc}
                    </div>
                  </Link>
                </div>
                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-haze group-hover:text-stone-300">
                  <span>{t.where === "browser" ? "In-browser" : "Server API"}</span>
                  <Link to={`/tools/${t.id}`} className="text-ember font-medium hover:underline">
                    Open →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="mt-8 space-y-2">
          {list.map((t) => {
            const isFav = favoriteIds.includes(t.id);
            return (
              <div
                key={t.id}
                className="glass group p-3.5 sm:px-5 sm:py-3.5 flex items-center justify-between gap-4 hover:border-ember/60 transition hover:bg-white/[0.06]"
              >
                <div className="flex items-center gap-3.5 min-w-0 flex-1">
                  <span className="text-2xl w-8 text-center shrink-0">{t.icon}</span>
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/tools/${t.id}`}
                      className="font-medium text-stone-100 text-sm sm:text-base group-hover:text-ember transition"
                    >
                      {t.name}
                    </Link>
                    <p className="text-xs text-haze truncate hidden sm:block">{t.desc}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] text-haze hidden md:inline-block">
                    {t.cat}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFavorite(t.id)}
                    className={`text-lg p-1 transition cursor-pointer ${
                      isFav ? "text-ember" : "text-stone-500 hover:text-stone-300"
                    }`}
                  >
                    {isFav ? "★" : "☆"}
                  </button>
                  <Link to={`/tools/${t.id}`} className="btn !py-1.5 !px-3 text-xs">
                    Launch
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!list.length && (
        <div className="py-16 text-center text-haze space-y-2">
          <p className="text-base text-stone-200">No tools found matching “{q}”</p>
          <p className="text-xs">
            {cat === "Favorites"
              ? "You haven't starred any tools yet. Click the star icon on any tool to pin it!"
              : "Try searching for keywords like 'pdf', 'image', 'convert', or choose 'All'."}
          </p>
        </div>
      )}
    </div>
  );
}
