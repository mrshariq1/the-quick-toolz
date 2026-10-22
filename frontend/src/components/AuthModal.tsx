import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getUser, setUser, UserProfile, getFavorites, getRecents, toggleFavorite } from "../lib/storage";
import { byId, ToolDef } from "../tools/index";
import { Logo } from "./Logo";

import { useGoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";


interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ isOpen, onClose }: AuthModalProps) {
  const { user, loginWithCredential, logout } = useAuth();
  const [favorites, setFavorites] = useState<ToolDef[]>([]);
  const [recents, setRecents] = useState<ToolDef[]>([]);
  const [activeTab, setActiveTab] = useState<"favorites" | "recents" | "settings">("favorites");
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState("");

  const loadData = () => {
    const favIds = getFavorites();
    setFavorites(favIds.map(byId).filter((t): t is ToolDef => !!t));
    const recentIds = getRecents();
    setRecents(recentIds.map(byId).filter((t): t is ToolDef => !!t));
  };

  useEffect(() => {
    if (isOpen) {
      loadData();
    }
  }, [isOpen, user]);

  useEffect(() => {
    const handler = () => loadData();
    window.addEventListener("tqt_storage_update", handler);
    return () => window.removeEventListener("tqt_storage_update", handler);
  }, []);

  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setIsSigningIn(true);
      setAuthError("");
      try {
        const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });
        if (!userInfoRes.ok) throw new Error("Could not fetch Google profile");
        const profile = await userInfoRes.json();

        const isUserAdmin =
          (profile.email || "").toLowerCase().trim() ===
          (import.meta.env.VITE_ADMIN_EMAIL || "princegamer14140@gmail.com").toLowerCase().trim();

        const userObj: UserProfile = {
          name: profile.name || profile.given_name || "Google User",
          email: profile.email || "",
          avatar: profile.picture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&h=120&fit=crop&crop=face",
          joinedAt: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
          token: tokenResponse.access_token,
          isAdmin: isUserAdmin,
        };

        setUser(userObj);
        await loginWithCredential(tokenResponse.access_token);
      } catch (err: any) {
        setAuthError(err.message || "Failed to sign in with Google");
      } finally {
        setIsSigningIn(false);
      }
    },
    onError: () => {
      setIsSigningIn(false);
    },
  });

  if (!isOpen) return null;

  const handleSignOut = () => {
    logout();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="glass w-full max-w-md !rounded-3xl border border-white/15 bg-[#100d0b] p-6 sm:p-7 shadow-2xl relative overflow-hidden">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute top-5 right-5 h-8 w-8 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/15 text-stone-300 hover:text-white transition text-sm"
        >
          ✕
        </button>

        {!user ? (
          /* Sign In Screen */
          <div className="text-center py-3">
            <div className="flex justify-center mb-4">
              <Logo className="scale-110" />
            </div>
            <p className="mt-2 text-xs sm:text-sm text-haze leading-relaxed max-w-xs mx-auto">
              Sign in with your Google account to sync your favorite bookmarked tools, AI prompts, and personal settings across devices.
            </p>

            <div className="mt-8 space-y-3">
              {authError && (
                <div className="p-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-300 text-center">
                  {authError}
                </div>
              )}

              {/* Google Sign In Button */}
              <button
                type="button"
                onClick={() => triggerGoogleLogin()}
                disabled={isSigningIn}
                className="w-full flex items-center justify-center gap-3 rounded-full bg-white px-5 py-3.5 text-stone-900 font-semibold text-sm transition hover:bg-stone-100 hover:shadow-lg disabled:opacity-75 cursor-pointer"
              >
                {isSigningIn ? (
                  <span className="animate-spin text-base">⏳</span>
                ) : (
                  <svg className="h-5 w-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.99 0 12s.45 3.83 1.25 5.42l4.03-3.15z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
                    />
                  </svg>
                )}
                <span>{isSigningIn ? "Signing in with Google..." : "Continue with Google"}</span>
              </button>
            </div>

            <div className="mt-8 pt-4 border-t border-white/5 text-[10px] text-haze/60 text-center leading-relaxed">
              By continuing, you agree to our{" "}
              <Link to="/terms" onClick={onClose} className="underline hover:text-stone-300">
                Terms of Use
              </Link>{" "}
              and{" "}
              <Link to="/privacy" onClick={onClose} className="underline hover:text-stone-300">
                Privacy Policy
              </Link>.
            </div>
          </div>
        ) : (
          /* User Profile & Bookmarks Screen */
          <div>
            <div className="flex items-center gap-3.5 pb-5 border-b border-white/10">
              <img
                src={user.avatar}
                alt={user.name}
                className="h-12 w-12 rounded-full border-2 border-ember object-cover"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="font-semibold text-stone-100 truncate text-base">{user.name}</h3>
                  <span className="text-xs text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded-full border border-emerald-500/20">
                    ✓ Google
                  </span>
                </div>
                <p className="text-xs text-haze truncate">{user.email}</p>
                <p className="text-[10px] text-haze/70 mt-0.5">Member since {user.joinedAt}</p>
              </div>
            </div>

            {/* Profile Tabs */}
            <div className="flex border-b border-white/10 mt-4">
              <button
                type="button"
                onClick={() => setActiveTab("favorites")}
                className={`flex-1 py-2 text-xs font-medium border-b-2 transition ${
                  activeTab === "favorites"
                    ? "border-ember text-white"
                    : "border-transparent text-haze hover:text-white"
                }`}
              >
                ⭐ Starred ({favorites.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("recents")}
                className={`flex-1 py-2 text-xs font-medium border-b-2 transition ${
                  activeTab === "recents"
                    ? "border-ember text-white"
                    : "border-transparent text-haze hover:text-white"
                }`}
              >
                🕒 Recent ({recents.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("settings")}
                className={`flex-1 py-2 text-xs font-medium border-b-2 transition ${
                  activeTab === "settings"
                    ? "border-ember text-white"
                    : "border-transparent text-haze hover:text-white"
                }`}
              >
                ⚙️ Account
              </button>
            </div>

            {/* Tab Contents */}
            <div className="py-4 min-h-[220px] max-h-[300px] overflow-y-auto pr-1">
              {activeTab === "favorites" && (
                <div className="space-y-2">
                  {favorites.length ? (
                    favorites.map((t) => (
                      <div
                        key={t.id}
                        className="flex items-center justify-between rounded-xl bg-white/5 p-2.5 hover:bg-white/10 transition"
                      >
                        <Link
                          to={`/tools/${t.id}`}
                          onClick={onClose}
                          className="flex items-center gap-2.5 min-w-0 flex-1"
                        >
                          <span className="text-xl shrink-0">{t.icon}</span>
                          <span className="text-sm font-medium text-stone-200 truncate">{t.name}</span>
                        </Link>
                        <button
                          type="button"
                          onClick={() => {
                            toggleFavorite(t.id);
                            loadData();
                          }}
                          className="text-ember hover:opacity-75 p-1 text-sm shrink-0"
                          title="Remove from favorites"
                        >
                          ★
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-10 text-xs text-haze">
                      <p>No favorites yet.</p>
                      <p className="mt-1">Click the star icon on any tool to pin it here!</p>
                    </div>
                  )}
                </div>
              )}

              {activeTab === "recents" && (
                <div className="space-y-2">
                  {recents.length ? (
                    recents.map((t) => (
                      <Link
                        key={t.id}
                        to={`/tools/${t.id}`}
                        onClick={onClose}
                        className="flex items-center gap-2.5 rounded-xl bg-white/5 p-2.5 hover:bg-white/10 transition"
                      >
                        <span className="text-xl shrink-0">{t.icon}</span>
                        <div className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-stone-200 truncate">{t.name}</span>
                          <span className="block text-[11px] text-haze truncate">{t.desc}</span>
                        </div>
                        <span className="text-xs text-haze">→</span>
                      </Link>
                    ))
                  ) : (
                    <div className="text-center py-10 text-xs text-haze">
                      No tools used in this session yet.
                    </div>
                  )}
                </div>
              )}

              {activeTab === "settings" && (
                <div className="space-y-3 text-xs">
                  <div className="rounded-xl border border-white/10 p-3 space-y-1">
                    <span className="text-haze font-medium">Data Storage:</span>
                    <p className="text-stone-300">
                      Your pinned tools and preferences are saved locally to this device.
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 p-3 space-y-1">
                    <span className="text-haze font-medium">Theme:</span>
                    <p className="text-stone-300">Modern OLED Obsidian Dark with Ember Glow.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="btn2 w-full !py-2.5 text-xs text-red-400 hover:text-red-300 border-red-500/20"
                  >
                    Sign Out of Account
                  </button>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-white/10 flex justify-between items-center">
              <span className="text-[11px] text-haze">Free Pro Tier Active</span>
              <button
                type="button"
                onClick={onClose}
                className="btn !py-1.5 !px-4 text-xs font-medium"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
