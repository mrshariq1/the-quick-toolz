import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useGoogleLogin } from "@react-oauth/google";
import { useAuth } from "../../context/AuthContext";
import SEO from "../../components/SEO";

export default function AdminLogin() {
  const { user, isAdmin, adminEmail, loginWithCredential } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Strict Security Check:
  // If a user is already logged in:
  // - If their email matches admin email: automatically redirect to /admin/dashboard
  // - If their email DOES NOT match: kick them back to home page ("/") immediately!
  useEffect(() => {
    if (user) {
      const userEmail = (user.email || "").toLowerCase().trim();
      const targetAdmin = adminEmail.toLowerCase().trim();

      if (userEmail === targetAdmin || isAdmin) {
        navigate("/admin/dashboard");
      } else {
        console.warn(`Unauthorized admin portal access attempt by ${userEmail}`);
        navigate("/", { replace: true });
      }
    }
  }, [user, isAdmin, adminEmail, navigate]);

  // Google OAuth Admin Sign-in
  const triggerAdminGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setLoading(true);
      setError("");
      try {
        const userInfoRes = await fetch("https://www.googleapis.com/oauth2/v3/userinfo", {
          headers: { Authorization: `Bearer ${tokenResponse.access_token}` },
        });

        if (!userInfoRes.ok) throw new Error("Could not retrieve Google profile");
        const profile = await userInfoRes.json();

        const userEmail = (profile.email || "").toLowerCase().trim();
        const targetAdmin = adminEmail.toLowerCase().trim();

        // Check if the signed in Google account is the authorized admin email
        if (userEmail !== targetAdmin) {
          setError(`Access Denied: Account (${userEmail}) is not authorized as Admin. Only ${targetAdmin} has access.`);
          setLoading(false);
          // Redirect unauthorized user to home after short notice
          setTimeout(() => navigate("/", { replace: true }), 2500);
          return;
        }

        // Valid Admin Account
        const adminProfile = {
          name: profile.name || "Administrator",
          email: profile.email,
          avatar: profile.picture || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&h=120&fit=crop&crop=face",
          joinedAt: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
          token: tokenResponse.access_token,
          isAdmin: true,
        };

        localStorage.setItem("tqt_user", JSON.stringify(adminProfile));
        localStorage.setItem(
          "tqt_admin_auth",
          JSON.stringify({
            email: adminProfile.email,
            token: tokenResponse.access_token,
            loginAt: new Date().toISOString(),
          })
        );
        window.dispatchEvent(new Event("tqt_auth_update"));

        await loginWithCredential(tokenResponse.access_token);
        navigate("/admin/dashboard");
      } catch (err: any) {
        setError(err.message || "Failed to authenticate with Google");
      } finally {
        setLoading(false);
      }
    },
    onError: () => {
      setLoading(false);
    },
  });

  const handlePasswordLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const apiBase = import.meta.env.VITE_API_URL || "";
      const res = await fetch(`${apiBase}/api/auth/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        throw new Error(data.error || "Invalid Email or Password");
      }

      localStorage.setItem(
        "tqt_admin_auth",
        JSON.stringify({
          email: data.email || email.trim(),
          token: data.token || ("tqt_admin_token_" + Date.now()),
          loginAt: new Date().toISOString(),
        })
      );
      navigate("/admin/dashboard");
    } catch (err: any) {
      setError(err.message || "Invalid Email or Password");
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-[80vh] grid place-items-center px-4 py-16">
      <SEO
        title="Admin Security Access - The Quick Toolz"
        description="Restricted administrative authentication gateway."
      />

      <div className="w-full max-w-md">
        <div className="glass p-8 sm:p-10 !rounded-3xl border-white/10 shadow-2xl relative overflow-hidden">
          {/* Ambient Glow */}
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-ember/20 blur-3xl" />

          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-grid h-12 w-12 place-items-center rounded-2xl bg-white/5 border border-white/10 text-xl text-ember mb-3">
              🛡️
            </div>
            <h1 className="text-2xl font-light tracking-tight text-stone-100">
              Admin Access Gateway
            </h1>
            <p className="mt-1 text-xs text-haze">
              Authorized personnel only. Restricted to <strong className="text-stone-300">{adminEmail}</strong>.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300 leading-relaxed">
              {error}
            </div>
          )}

          {/* 1. Primary: One-Click Google Admin Sign-In */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => triggerAdminGoogleLogin()}
              disabled={loading}
              className="w-full flex items-center justify-center gap-3 rounded-xl bg-white px-4 py-3 text-stone-900 font-semibold text-xs sm:text-sm transition hover:bg-stone-100 shadow-md cursor-pointer disabled:opacity-75"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.15z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.17 0 9.99 0 12s.45 3.83 1.25 5.42l4.03-3.15z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
              </svg>
              <span>{loading ? "Verifying Authorization..." : "Sign in as Admin with Google"}</span>
            </button>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-white/10" />
              <span className="flex-shrink mx-3 text-[11px] text-haze uppercase tracking-wider">
                Or Password
              </span>
              <div className="flex-grow border-t border-white/10" />
            </div>

            {/* 2. Secondary: Email & Password Form */}
            <form onSubmit={handlePasswordLogin} className="space-y-3.5">
              <div>
                <label className="label text-xs" htmlFor="admin-email">
                  Admin Email Address
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={adminEmail}
                  className="field text-xs !py-2.5"
                />
              </div>

              <div>
                <label className="label text-xs" htmlFor="admin-pass">
                  Password
                </label>
                <input
                  id="admin-pass"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="field text-xs !py-2.5"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="btn w-full !py-2.5 text-xs font-semibold shadow-lg shadow-ember/20 cursor-pointer"
              >
                {loading ? "Authenticating..." : "Access Dashboard →"}
              </button>
            </form>
          </div>

          <div className="mt-6 pt-4 border-t border-white/5 text-[11px] text-haze/70 text-center leading-relaxed">
            Non-admin accounts will be automatically redirected to the public website.
          </div>
        </div>
      </div>
    </div>
  );
}
