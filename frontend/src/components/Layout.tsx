import React, { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { TOOLS, CATS } from "../tools/index";
import { getUser, UserProfile } from "../lib/storage";
import AuthModal from "./AuthModal";
import CommandPalette from "./CommandPalette";
import { Logo } from "./Logo";
import MonetagAd from "./MonetagAd";
import AdsterraDirectLink from "./AdsterraDirectLink";

import UserMenu from "./UserMenu";
import { useAuth } from "../context/AuthContext";

const links: [string, string][] = [
  ["/", "Home"],
  ["/tools", "Tools"],
  ["/blog", "Blog & Guides"],
  ["/about", "About"],
  ["/contact", "Contact"],
];


function Navbar({ onOpenAuth, onOpenCmd }: { onOpenAuth: () => void; onOpenCmd: () => void }) {
  const [open, setOpen] = useState(false);
  const { user, isAdmin, logout } = useAuth();
  const { pathname } = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `transition text-xs lg:text-sm font-medium py-2 px-1 hover:text-white relative ${
      isActive ? "text-white" : "text-haze"
    }`;

  const mobileNavLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center justify-between rounded-xl px-4 py-3 text-sm transition ${
      isActive ? "bg-ember/15 text-white font-semibold" : "text-haze hover:bg-white/5 hover:text-white"
    }`;

  return (
    <header className="sticky top-0 z-40 px-3 sm:px-4 pt-[max(0.6rem,env(safe-area-inset-top))] animate-in fade-in slide-in-from-top-4 duration-500">
      <nav
        className="mx-auto flex max-w-6xl items-center justify-between gap-8 !rounded-2xl px-5 sm:px-8 py-3 bg-stone-950/70 backdrop-blur-md shadow-lg border border-white/10"
        aria-label="Main Navigation"
      >
        <Logo />

        {/* Desktop navigation */}
        <div className="hidden gap-6 text-sm md:flex items-center">
          {links.map(([to, n]) => (
            <NavLink key={to} to={to} end={to === "/"} className={navLinkClass}>
              {n}
            </NavLink>
          ))}
        </div>

        {/* Search & Actions */}
        <div className="hidden sm:flex items-center gap-2.5">
          <AdsterraDirectLink variant="badge" label="Partner Perks" />
          {/* Command Palette Trigger */}
          <button
            type="button"
            onClick={onOpenCmd}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3.5 py-1.5 text-xs text-haze transition hover:border-white/25 hover:text-white cursor-pointer"
          >
            <span>🔍 Search</span>
            <kbd className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-mono text-stone-300">
              ⌘K
            </kbd>
          </button>

          {/* User & Google Sign In Menu */}
          <UserMenu onOpenSavedModal={onOpenAuth} />
        </div>

        {/* Mobile menu and search buttons */}
        <div className="flex items-center gap-1.5 md:hidden">
          <button
            type="button"
            onClick={onOpenCmd}
            aria-label="Search"
            className="flex h-9 w-9 items-center justify-center rounded-full text-stone-200 hover:bg-white/10"
          >
            🔍
          </button>
          <button
            type="button"
            onClick={onOpenAuth}
            aria-label="Account"
            className="flex h-9 w-9 items-center justify-center rounded-full text-stone-200 hover:bg-white/10"
          >
            {user ? (
              <img src={user.avatar} alt="User" className="h-6 w-6 rounded-full border border-ember object-cover" />
            ) : (
              "👤"
            )}
          </button>
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/5 border border-white/10 text-stone-200 hover:bg-white/10 transition cursor-pointer"
            onClick={() => setOpen(true)}
            aria-expanded={open}
            aria-label="Open navigation menu"
          >
            ☰
          </button>
        </div>
      </nav>

      {/* Mobile Sliding Sidebar Drawer & Backdrop */}
      {open && (
        <div className="fixed inset-0 z-50 md:hidden animate-in fade-in duration-200">
          {/* Backdrop overlay */}
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />

          {/* Slide-out Sidebar Panel */}
          <aside className="fixed inset-y-0 right-0 w-80 max-w-[85vw] bg-[#0c0a09] border-l border-white/10 p-6 flex flex-col justify-between shadow-2xl z-50 animate-in slide-in-from-right duration-300">
            <div>
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-5 border-b border-white/10">
                <Logo />
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="grid h-8 w-8 place-items-center rounded-xl bg-white/5 border border-white/10 text-stone-300 hover:text-white transition"
                  aria-label="Close menu"
                >
                  ✕
                </button>
              </div>

              {/* Main Navigation Links */}
              <div className="mt-6 space-y-1">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-haze/70 px-3 mb-2">
                  Navigation
                </div>
                {links.map(([to, n]) => (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === "/"}
                    className={mobileNavLinkClass}
                    onClick={() => setOpen(false)}
                  >
                    <span>{n}</span>
                    <span className="text-xs text-haze">→</span>
                  </NavLink>
                ))}
              </div>

              {/* Quick Launch Shortcuts */}
              <div className="mt-6 pt-5 border-t border-white/10">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-haze/70 px-3 mb-2">
                  Popular Quick Tools
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <Link
                    to="/tools/ai-image"
                    onClick={() => setOpen(false)}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition flex items-center gap-2"
                  >
                    <span>🎨</span>
                    <span className="truncate text-stone-200 font-medium">AI Image</span>
                  </Link>
                  <Link
                    to="/tools/pdf-merge"
                    onClick={() => setOpen(false)}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition flex items-center gap-2"
                  >
                    <span>📄</span>
                    <span className="truncate text-stone-200 font-medium">Merge PDF</span>
                  </Link>
                  <Link
                    to="/tools/ai-enhance"
                    onClick={() => setOpen(false)}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition flex items-center gap-2"
                  >
                    <span>✨</span>
                    <span className="truncate text-stone-200 font-medium">Enhancer</span>
                  </Link>
                  <Link
                    to="/tools/qr-code"
                    onClick={() => setOpen(false)}
                    className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition flex items-center gap-2"
                  >
                    <span>▦</span>
                    <span className="truncate text-stone-200 font-medium">QR Code</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="pt-5 border-t border-white/10 space-y-2">
              {user ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-2 rounded-xl bg-white/5 border border-white/10">
                    <img src={user.avatar} alt={user.name} className="h-9 w-9 rounded-full object-cover border border-ember" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1">
                        <span className="font-semibold text-stone-100 text-xs truncate">{user.name}</span>
                        {isAdmin && <span className="text-[9px] bg-ember/20 text-ember px-1 rounded font-mono">ADMIN</span>}
                      </div>
                      <p className="text-[10px] text-haze truncate">{user.email}</p>
                    </div>
                  </div>

                  {isAdmin && (
                    <Link
                      to="/admin/dashboard"
                      onClick={() => setOpen(false)}
                      className="btn w-full !py-2 text-xs font-medium text-center block !bg-ember/20 border border-ember/30 text-white"
                    >
                      🛡️ Admin Dashboard
                    </Link>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      onOpenAuth();
                    }}
                    className="btn2 w-full !py-2 text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>⭐</span>
                    <span>Saved Tools</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      setOpen(false);
                    }}
                    className="w-full py-2 text-xs text-red-400 hover:text-red-300 text-center block rounded-xl bg-red-500/10 border border-red-500/20 cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenAuth();
                  }}
                  className="btn2 w-full !py-2.5 text-xs flex items-center justify-center gap-2 cursor-pointer"
                >
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z" />
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z" />
                    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.99 0 12s.45 3.83 1.25 5.42l4.03-3.15z" />
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                  </svg>
                  <span>Sign In with Google</span>
                </button>
              )}
              <Link
                to="/tools"
                onClick={() => setOpen(false)}
                className="btn w-full !py-2.5 text-xs font-semibold text-center block"
              >
                Browse All {TOOLS.length} Free Tools →
              </Link>
            </div>
          </aside>
        </div>
      )}
    </header>
  );
}

function Footer({ onOpenAuth }: { onOpenAuth: () => void }) {
  const col = "flex flex-col gap-2.5";
  const linkClass = "text-haze hover:text-white transition text-xs sm:text-sm";

  return (
    <footer className="mx-auto mt-24 sm:mt-32 max-w-6xl px-4 pb-8 sm:px-6">
      <div className="glass grid gap-8 sm:gap-10 p-6 sm:p-10 text-sm grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1.2fr] border-white/10">
        <div className="sm:col-span-2 lg:col-span-1">
          <Logo />
          <p className="mt-4 max-w-sm leading-relaxed text-haze text-xs sm:text-sm">
            Free everyday web tools for creators, developers, students, and professionals.
            Process images, combine PDFs, generate AI art, calculate finances, and convert data with zero tracking.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onOpenAuth}
              className="text-xs text-ember hover:underline font-medium inline-flex items-center gap-1"
            >
              <span>⭐ Manage Saved Tools</span>
            </button>
            <span className="text-stone-600">•</span>
            <Link to="/blog" className="text-xs text-stone-300 hover:text-white">
              Read Guides & Tips
            </Link>
          </div>
        </div>

        <div className={col}>
          <div className="font-semibold text-stone-100">Popular Tools</div>
          {CATS.slice(0, 5).map((c) => (
            <Link key={c} className={linkClass} to={`/tools?cat=${encodeURIComponent(c)}`}>
              {c} Tools
            </Link>
          ))}
        </div>

        <div className={col}>
          <div className="font-semibold text-stone-100">Guides & Tutorials</div>
          <Link className={linkClass} to="/blog/how-to-compress-and-enhance-images-without-losing-quality">
            Image Optimization Guide
          </Link>
          <Link className={linkClass} to="/blog/mastering-pdf-manipulation-merge-split-and-image-to-pdf">
            PDF Merging & Splitting
          </Link>
          <Link className={linkClass} to="/blog/ai-prompt-engineering-formulas-for-captivating-art-and-copy">
            AI Prompt Engineering
          </Link>
          <Link className={linkClass} to="/blog/developer-essentials-base64-json-and-cryptographic-hashes">
            Developer Web Utilities
          </Link>
          <Link to="/blog" className="text-xs text-ember font-medium mt-1 hover:underline">
            Browse all articles →
          </Link>
        </div>

        <div className={col}>
          <div className="font-semibold text-stone-100">Company & Legal</div>
          {[
            ["/about", "About Us"],
            ["/contact", "Contact & Tool Requests"],
            ["/privacy", "Privacy Policy"],
            ["/terms", "Terms of Service"],
            ["/disclaimer", "Disclaimer"],
            ["/cookies", "Cookie Policy"],
          ].map(([to, n]) => (
            <Link key={to} className={linkClass} to={to}>
              {n}
            </Link>
          ))}
        </div>

        <div className={col}>
          <div className="font-semibold text-stone-100">Creator & Developer</div>
          <p className="text-xs text-haze leading-relaxed">
            Engineered with high performance and modern web standards.
          </p>
          <div className="mt-3 p-3 rounded-2xl bg-ember/10 border border-ember/20 text-xs text-stone-200 font-medium">
            <span className="block text-haze text-[11px] mb-1">Developer</span>
            <span className="text-ember font-bold text-sm tracking-wide">Developed with ❤️ by Mr. Shariq</span>
          </div>
        </div>
      </div>
      <p className="mt-6 text-center text-xs text-haze/70">
        © {new Date().getFullYear()} The Quick Toolz. 100% Free, Private, and High Performance.
      </p>
    </footer>
  );
}

export default function Layout() {
  const { pathname } = useLocation();
  const [authOpen, setAuthOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const handleCmdOpen = () => setCmdOpen(true);
    window.addEventListener("tqt_open_command_palette", handleCmdOpen);
    return () => window.removeEventListener("tqt_open_command_palette", handleCmdOpen);
  }, []);

  return (
    <div className="min-h-screen flex flex-col justify-between selection:bg-ember selection:text-white">
      <MonetagAd />
      <Navbar onOpenAuth={() => setAuthOpen(true)} onOpenCmd={() => setCmdOpen(true)} />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      <Footer onOpenAuth={() => setAuthOpen(true)} />

      {/* Global Modals */}
      <AuthModal isOpen={authOpen} onClose={() => setAuthOpen(false)} />
      <CommandPalette isOpen={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
}
