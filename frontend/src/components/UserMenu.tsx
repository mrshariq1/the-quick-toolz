import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import { useAuth } from "../context/AuthContext";

export default function UserMenu({ onOpenSavedModal }: { onOpenSavedModal?: () => void }) {
  const { user, isAdmin, loginWithCredential, logout } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loginError, setLoginError] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Google OAuth popup login handler using @react-oauth/google
  const triggerGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      setLoginError("");
      try {
        // Fetch user profile from Google UserInfo endpoint using the access token
        const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });

        if (!userInfoRes.ok) {
          throw new Error("Could not retrieve profile from Google");
        }

        const profile = await userInfoRes.json();

        // If access token is provided, construct synthetic credential or pass token
        // Use tokenResponse.access_token or id_token
        const syntheticToken = tokenResponse.access_token;

        // Persist through auth context
        await loginWithCredential(syntheticToken);

        // Also update stored profile with accurate Google fields
        const isUserAdmin =
          (profile.email || "").toLowerCase().trim() ===
          (import.meta.env.VITE_ADMIN_EMAIL || "princegamer14140@gmail.com").toLowerCase().trim();

        const userObj = {
          name: profile.name || profile.given_name || "Google User",
          email: profile.email || "",
          avatar: profile.picture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&h=120&fit=crop&crop=face",
          joinedAt: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
          token: syntheticToken,
          isAdmin: isUserAdmin,
        };

        localStorage.setItem("tqt_user", JSON.stringify(userObj));
        window.dispatchEvent(new Event("tqt_auth_update"));

        if (isUserAdmin) {
          localStorage.setItem(
            "tqt_admin_auth",
            JSON.stringify({
              email: profile.email,
              token: syntheticToken,
              loginAt: new Date().toISOString(),
            })
          );
        }
      } catch (err: any) {
        console.error("Google sign in failed:", err);
        setLoginError("Could not sign in with Google. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    onError: (err) => {
      console.warn("Google Login window cancelled or failed:", err);
      setLoading(false);
    },
  });

  const handleSignOut = () => {
    logout();
    setDropdownOpen(false);
    navigate("/");
  };

  if (!user) {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => triggerGoogleLogin()}
          disabled={loading}
          className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-medium text-stone-200 transition hover:bg-white/20 hover:border-white/30 cursor-pointer shadow-sm hover:shadow"
          aria-label="Sign in with Google"
        >
          {loading ? (
            <div className="h-3.5 w-3.5 animate-spin rounded-full border border-white border-t-transparent" />
          ) : (
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24">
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
          <span>{loading ? "Connecting…" : "Sign in"}</span>
        </button>

        {loginError && (
          <div className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-red-900/90 p-2 text-[11px] text-red-200 border border-red-500/30 z-50 shadow-xl">
            {loginError}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Profile Button */}
      <button
        type="button"
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="flex items-center gap-2 rounded-full border border-white/10 bg-white/5 py-1 pl-1 pr-3 text-xs font-medium text-stone-200 hover:border-ember/60 transition cursor-pointer"
        aria-expanded={dropdownOpen}
        aria-haspopup="true"
      >
        <div className="relative">
          <img
            src={user.avatar}
            alt={user.name}
            className="h-6 w-6 rounded-full object-cover border border-ember"
          />
          <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-stone-950" />
        </div>
        <span className="truncate max-w-[90px] text-stone-200 font-medium">
          {user.name.split(" ")[0]}
        </span>
        <span className="text-[10px] text-haze">▼</span>
      </button>

      {/* Profile Dropdown Menu */}
      {dropdownOpen && (
        <div className="absolute right-0 top-full mt-2 w-64 rounded-2xl border border-white/15 bg-[#120f0d] p-3 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 backdrop-blur-xl">
          {/* User Info Header */}
          <div className="flex items-center gap-3 p-2 pb-3 border-b border-white/10">
            <img
              src={user.avatar}
              alt={user.name}
              className="h-10 w-10 rounded-full object-cover border border-ember"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1">
                <span className="font-semibold text-stone-100 text-sm truncate">{user.name}</span>
                {isAdmin && (
                  <span className="text-[10px] bg-ember/20 text-ember px-1.5 py-0.2 rounded font-mono">
                    ADMIN
                  </span>
                )}
              </div>
              <p className="text-[11px] text-haze truncate">{user.email}</p>
            </div>
          </div>

          {/* Links */}
          <div className="mt-2 space-y-1">
            {isAdmin && (
              <Link
                to="/admin/dashboard"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-ember hover:bg-ember/10 transition"
              >
                <span>🛡️</span>
                <span>Admin Dashboard</span>
              </Link>
            )}

            <button
              type="button"
              onClick={() => {
                setDropdownOpen(false);
                onOpenSavedModal?.();
              }}
              className="w-full flex items-center justify-between rounded-xl px-3 py-2 text-xs text-stone-200 hover:bg-white/5 transition text-left cursor-pointer"
            >
              <span className="flex items-center gap-2">
                <span>⭐</span>
                <span>Saved & Starred Tools</span>
              </span>
              <span className="text-[10px] text-haze">Open</span>
            </button>

            <Link
              to="/tools?cat=Favorites"
              onClick={() => setDropdownOpen(false)}
              className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-stone-200 hover:bg-white/5 transition"
            >
              <span>📌</span>
              <span>Quick Bookmarks</span>
            </Link>
          </div>

          {/* Logout Button */}
          <div className="mt-2 pt-2 border-t border-white/10">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-red-400 hover:bg-red-500/10 transition cursor-pointer"
            >
              <span>🚪</span>
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
