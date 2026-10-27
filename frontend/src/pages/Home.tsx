import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Hero } from "../components/home/Hero";
import { Orbit, Marquee } from "../components/home/Orbit";
import { Stats, Features, Demo } from "../components/home/Showcase";
import { Categories, Steps, Faq, Cta } from "../components/home/Browse";
import { byId, ToolDef } from "../tools/index";
import { getFavorites } from "../lib/storage";
import { BLOG_POSTS } from "../lib/blogData";
import SEO from "../components/SEO";
import AdBanner from "../components/AdBanner";
import AdsterraNativeBanner from "../components/AdsterraNativeBanner";

export default function Home() {
  const [favoriteTools, setFavoriteTools] = useState<ToolDef[]>([]);

  useEffect(() => {
    const favIds = getFavorites();
    setFavoriteTools(favIds.map(byId).filter((t): t is ToolDef => !!t));
    const handler = () => {
      const updatedIds = getFavorites();
      setFavoriteTools(updatedIds.map(byId).filter((t): t is ToolDef => !!t));
    };
    window.addEventListener("tqt_storage_update", handler);
    return () => window.removeEventListener("tqt_storage_update", handler);
  }, []);

  return (
    <>
      <SEO
        title="The Quick Toolz - Free Online PDF, AI, Image & Developer Utilities"
        description="Fast, 100% private in-browser tools: AI image generator, photo enhancer, PDF merge, compressor, converters, and calculators. Zero sign up required."
        ogTitle="The Quick Toolz - Small jobs, done in seconds"
        ogDescription="Free online web utilities: enhance images, merge PDFs, generate AI art, and calculate anything instantly."
      />

      {/* 1. Hero with interactive quick search and animated badges */}
      <Hero />

      {/* Strategic Leaderboard AdSense Slot below Hero */}
      <div className="mx-auto max-w-5xl px-4 -mt-16 mb-8 relative z-10">
        <AdBanner slot="home-leaderboard" />
      </div>

      {/* 2. Infinite marquee running promises & tools */}
      <Marquee />

      {/* 3. Live Animated Counter Stats */}
      <Stats />

      {/* 4. Central Orbit Graphic with connection flows */}
      <Orbit />

      {/* 5. Core Feature Highlights & Emojis */}
      <Features />

      {/* 6. Interactive Live Demo with before/after slider */}
      <Demo />

      {/* 7. Categorized Visual Rail & Spotlight Cards */}
      <Categories />

      {/* 8. 3-Step Flow with Animated Path Draw */}
      <Steps />

      {/* 9. User Pinned / Starred Quick Access (if any exist) */}
      {favoriteTools.length > 0 && (
        <section className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
          <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <span className="text-ember text-lg">⭐</span>
              <h2 className="text-lg sm:text-xl font-light text-stone-100">Your Pinned Tools</h2>
            </div>
            <Link to="/tools?cat=Favorites" className="text-xs text-ember hover:underline font-medium">
              Manage Pinned ({favoriteTools.length}) →
            </Link>
          </div>
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-4 lg:grid-cols-6">
            {favoriteTools.slice(0, 6).map((t) => (
              <Link
                key={t.id}
                to={`/tools/${t.id}`}
                className="glass p-3 sm:p-4 !rounded-2xl hover:border-ember/60 transition hover:bg-white/[0.06] text-center flex flex-col items-center justify-center shadow-lg"
              >
                <span className="text-2xl mb-1.5">{t.icon}</span>
                <span className="text-xs font-medium text-stone-200 truncate w-full">{t.name}</span>
                <span className="text-[10px] text-haze mt-0.5">{t.cat}</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 10. Featured Guides & Tutorials (Blog Section) */}
      <section className="mx-auto mt-24 sm:mt-28 max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-3 border-b border-white/10 pb-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-ember text-xs font-semibold uppercase tracking-wider mb-1">
              <span>📚 Knowledge Hub & Guides</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-light text-stone-100">Guides, Tips & Best Practices</h2>
            <p className="text-xs sm:text-sm text-haze mt-1">Get the most out of our free web utilities.</p>
          </div>
          <Link to="/blog" className="text-xs sm:text-sm font-medium text-ember hover:underline">
            View all guides →
          </Link>
        </div>

        <div className="grid gap-4 sm:gap-6 grid-cols-1 md:grid-cols-3">
          {BLOG_POSTS.slice(0, 3).map((post) => (
            <Link
              key={post.slug}
              to={`/blog/${post.slug}`}
              className="glass group flex flex-col justify-between p-6 !rounded-2xl border-white/10 hover:border-ember/60 hover:bg-white/[0.06] transition shadow-xl"
            >
              <div>
                <div className="flex items-center justify-between text-xs text-haze mb-3">
                  <span className="rounded-full bg-white/5 border border-white/10 px-2.5 py-0.5 text-stone-300">
                    {post.category}
                  </span>
                  <span>{post.readTime}</span>
                </div>
                <h3 className="text-base sm:text-lg font-medium text-stone-100 group-hover:text-ember transition line-clamp-2">
                  {post.title}
                </h3>
                <p className="mt-2 text-xs text-haze leading-relaxed line-clamp-3">
                  {post.excerpt}
                </p>
              </div>
              <div className="mt-5 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-haze">
                <span className="font-medium text-stone-300">{post.author.name}</span>
                <span className="text-ember font-medium">Read guide →</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Adsterra Native Sponsored Recommendations */}
      <div className="mx-auto max-w-5xl px-4 my-8">
        <AdsterraNativeBanner />
      </div>

      {/* 11. Frequently Asked Questions */}
      <Faq />

      {/* 12. Bottom CTA with spinning concentric rings */}
      <Cta />
    </>
  );
}
