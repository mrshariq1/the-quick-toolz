import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getBlogPost } from "../lib/blogData";
import { TOOLS, byId, ToolDef } from "../tools/index";
import AdBanner from "../components/AdBanner";

export default function BlogPostPage() {
  const { slug } = useParams();
  const post = getBlogPost(slug);
  const [copied, setCopied] = useState(false);

  if (!post) {
    return (
      <div className="mx-auto max-w-xl px-4 py-24 text-center">
        <div className="glass p-8 sm:p-12 !rounded-3xl border-white/10 shadow-2xl">
          <div className="text-5xl mb-4 text-ember">📖</div>
          <h1 className="text-2xl font-light text-stone-100">Guide Not Found</h1>
          <p className="mt-2 text-xs sm:text-sm text-haze">
            The tutorial you are looking for does not exist or may have been renamed.
          </p>
          <Link to="/blog" className="btn mt-6 text-sm">
            ← Return to Blog
          </Link>
        </div>
      </div>
    );
  }

  const relatedTools: ToolDef[] = post.relatedToolIds
    .map(byId)
    .filter((t): t is ToolDef => !!t);

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore */
    }
  };

  return (
    <article className="mx-auto max-w-4xl px-4 pt-8 sm:pt-12 sm:px-6">
      {/* Breadcrumb & Navigation */}
      <div className="flex items-center justify-between text-xs text-haze mb-6 border-b border-white/10 pb-4">
        <Link to="/blog" className="flex items-center gap-1.5 hover:text-white transition font-medium">
          <span>←</span>
          <span>Back to all guides</span>
        </Link>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleShare}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs hover:border-white/30 text-stone-300 transition cursor-pointer"
          >
            {copied ? "✓ Link Copied!" : "🔗 Share Article"}
          </button>
        </div>
      </div>

      {/* Article Header */}
      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-ember/20 text-ember px-3 py-1 text-xs font-semibold border border-ember/30">
            {post.category}
          </span>
          <span className="text-xs text-haze">{post.readTime}</span>
          <span className="text-xs text-haze">• {post.date}</span>
        </div>

        <h1 className="text-3xl sm:text-4xl md:text-5xl font-light text-stone-100 tracking-tight leading-[1.15]">
          {post.title}
        </h1>

        <p className="text-sm sm:text-base text-haze leading-relaxed max-w-3xl">
          {post.excerpt}
        </p>

        {/* Author Details */}
        <div className="flex items-center gap-3 pt-3 border-t border-white/10">
          <img
            src={post.author.avatar}
            alt={post.author.name}
            className="h-10 w-10 rounded-full object-cover border border-white/15"
          />
          <div>
            <div className="font-medium text-stone-200 text-sm">{post.author.name}</div>
            <div className="text-xs text-haze">{post.author.role}</div>
          </div>
        </div>
      </header>

      {/* Main Article Body */}
      <div className="glass mt-8 sm:mt-10 p-6 sm:p-10 !rounded-3xl border-white/15 shadow-2xl space-y-8">
        {post.content.map((section, idx) => (
          <section key={idx} className="space-y-3">
            {section.heading && (
              <h2 className="text-xl sm:text-2xl font-light text-stone-100 tracking-tight pt-2">
                {section.heading}
              </h2>
            )}
            <p className="text-sm sm:text-base text-stone-300 leading-relaxed">
              {section.text}
            </p>

            {section.tip && (
              <div className="rounded-2xl border border-ember/30 bg-ember/10 p-4 sm:p-5 text-xs sm:text-sm text-stone-200 flex items-start gap-3 my-4">
                <span className="text-xl shrink-0">💡</span>
                <span className="leading-relaxed">{section.tip}</span>
              </div>
            )}

            {section.code && (
              <pre className="rounded-2xl bg-black/60 border border-white/10 p-4 overflow-x-auto text-xs sm:text-sm font-mono text-stone-200 my-4">
                <code>{section.code}</code>
              </pre>
            )}
          </section>
        ))}
      </div>

      {/* Google AdSense Placement */}
      <AdBanner slot="9876543210" className="mt-10" />

      {/* Interactive Tools Mentioned in this Guide */}
      {relatedTools.length > 0 && (
        <section className="mt-8 border-t border-white/10 pt-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-xl sm:text-2xl font-light text-stone-100">
                Interactive Tools in this Guide
              </h3>
              <p className="text-xs sm:text-sm text-haze mt-0.5">
                Run these free browser utilities right now with zero installs.
              </p>
            </div>
            <Link to="/tools" className="text-xs text-ember hover:underline font-medium">
              All {TOOLS.length} tools →
            </Link>
          </div>

          <div className="grid gap-3 sm:gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
            {relatedTools.map((t) => (
              <Link
                key={t.id}
                to={`/tools/${t.id}`}
                className="glass p-4 !rounded-2xl hover:border-ember/60 transition hover:bg-white/[0.06] flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between">
                    <span className="text-2xl">{t.icon}</span>
                    <span className="text-[10px] text-haze bg-white/5 px-2 py-0.5 rounded-full">
                      {t.cat}
                    </span>
                  </div>
                  <div className="mt-3 font-semibold text-sm text-stone-100">{t.name}</div>
                  <div className="mt-1 text-xs text-haze line-clamp-2">{t.desc}</div>
                </div>
                <div className="mt-3 pt-2 border-t border-white/5 text-xs text-ember font-medium">
                  Launch tool →
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Bottom Back Button */}
      <div className="mt-12 text-center pb-8">
        <Link to="/blog" className="btn2 text-xs">
          ← Back to all guides
        </Link>
      </div>
    </article>
  );
}
