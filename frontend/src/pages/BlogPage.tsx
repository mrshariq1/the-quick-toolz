import React, { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { BLOG_POSTS, BLOG_CATEGORIES, BlogPost } from "../lib/blogData";

export default function BlogPage() {
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState("");
  const activeCat = params.get("cat") || "All";

  const query = q.trim().toLowerCase();
  const filtered = BLOG_POSTS.filter((post) => {
    const matchCat = activeCat === "All" || post.category === activeCat;
    const matchQuery =
      !query ||
      (post.title + " " + post.excerpt + " " + post.category).toLowerCase().includes(query);
    return matchCat && matchQuery;
  });

  const featured = BLOG_POSTS[0];

  return (
    <div className="mx-auto max-w-6xl px-4 pt-10 sm:pt-14 sm:px-6">
      {/* Blog Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1 text-xs text-haze">
          <span className="text-ember">📚</span>
          <span>Knowledge Base & Tutorials</span>
        </div>
        <h1 className="text-3xl sm:text-5xl md:text-6xl font-light text-stone-100 tracking-tight">
          Guides, Tutorials & <span className="text-ember font-normal">Tips</span>
        </h1>
        <p className="text-xs sm:text-sm md:text-base text-haze leading-relaxed">
          Master image compression, PDF manipulation, developer workflows, and AI prompting with practical step-by-step guides.
        </p>

        {/* Search bar */}
        <div className="max-w-md mx-auto pt-2">
          <input
            type="search"
            placeholder="Search guides (e.g. compress, pdf, prompt)..."
            className="field text-sm !rounded-full pl-5 pr-4 py-3"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap justify-center gap-2 pt-2">
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setParams(cat === "All" ? {} : { cat })}
              className={`rounded-full border px-4 py-1.5 text-xs font-medium transition cursor-pointer ${
                activeCat === cat
                  ? "border-ember bg-ember/20 text-white shadow-sm"
                  : "border-white/10 text-haze hover:border-white/20 hover:text-white"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Article Banner (when viewing All and no search) */}
      {activeCat === "All" && !q && featured && (
        <div className="mt-12 sm:mt-16">
          <Link
            to={`/blog/${featured.slug}`}
            className="glass group block !rounded-3xl p-6 sm:p-10 border-white/15 hover:border-ember/60 transition shadow-2xl relative overflow-hidden"
          >
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="rounded-full bg-ember/20 text-ember px-3 py-1 text-xs font-semibold border border-ember/30">
                ⭐ Featured Guide
              </span>
              <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-haze">
                {featured.category}
              </span>
              <span className="text-xs text-haze ml-auto">{featured.readTime}</span>
            </div>

            <div className="grid gap-6 md:grid-cols-[1fr_auto] items-center">
              <div>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-stone-100 group-hover:text-ember transition">
                  {featured.title}
                </h2>
                <p className="mt-3 text-xs sm:text-sm text-haze leading-relaxed max-w-2xl line-clamp-3">
                  {featured.excerpt}
                </p>

                <div className="mt-6 flex items-center gap-3">
                  <img
                    src={featured.author.avatar}
                    alt={featured.author.name}
                    className="h-8 w-8 rounded-full object-cover border border-white/10"
                  />
                  <div className="text-xs">
                    <span className="font-medium text-stone-200">{featured.author.name}</span>
                    <span className="text-haze ml-2">• {featured.date}</span>
                  </div>
                </div>
              </div>

              <div className="text-5xl sm:text-7xl p-4 sm:p-8 bg-white/5 rounded-3xl border border-white/5 text-center shrink-0 self-center">
                {featured.icon}
              </div>
            </div>
          </Link>
        </div>
      )}

      {/* Articles Grid */}
      <div className="mt-12">
        <h2 className="text-xl sm:text-2xl font-light text-stone-100 mb-6 flex items-center justify-between">
          <span>{activeCat === "All" ? "All Articles" : `${activeCat} Guides`}</span>
          <span className="text-xs text-haze font-normal">{filtered.length} articles</span>
        </h2>

        <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((post) => (
            <Link
              key={post.slug}
              to={`/blog/${post.slug}`}
              className="glass group flex flex-col justify-between p-6 !rounded-2xl border-white/10 hover:border-ember/60 hover:bg-white/[0.05] transition shadow-lg"
            >
              <div>
                <div className="flex items-start justify-between">
                  <span className="text-3xl p-2 bg-white/5 rounded-xl border border-white/5">
                    {post.icon}
                  </span>
                  <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-haze">
                    {post.category}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-medium text-stone-100 group-hover:text-ember transition line-clamp-2">
                  {post.title}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-haze leading-relaxed line-clamp-3">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs text-haze">
                <div className="flex items-center gap-2">
                  <img
                    src={post.author.avatar}
                    alt={post.author.name}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                  <span className="truncate max-w-[110px]">{post.author.name}</span>
                </div>
                <span>{post.readTime}</span>
              </div>
            </Link>
          ))}
        </div>

        {!filtered.length && (
          <div className="py-16 text-center text-haze space-y-2">
            <p className="text-base text-stone-200">No guides found matching “{q}”</p>
            <p className="text-xs">Try searching for keywords like "image", "pdf", or select another category.</p>
          </div>
        )}
      </div>
    </div>
  );
}
