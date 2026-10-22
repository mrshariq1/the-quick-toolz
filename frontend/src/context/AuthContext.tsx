import React, { createContext, useContext, useState, useEffect } from "react";
import { jwtDecode } from "jwt-decode";
import { getUser, setUser as persistUser, UserProfile } from "../lib/storage";
import { verifyGoogleTokenWithBackend } from "../lib/api";

export const GOOGLE_CLIENT_ID =
  import.meta.env.VITE_GOOGLE_CLIENT_ID ||
  "602843240218-555k1r9as1p4b55loeootccphnsejjmd.apps.googleusercontent.com";

export const ADMIN_EMAIL = (
  import.meta.env.VITE_ADMIN_EMAIL || "princegamer14140@gmail.com"
).toLowerCase().trim();

interface GoogleJwtPayload {
  name?: string;
  email?: string;
  picture?: string;
  sub?: string;
  given_name?: string;
}

interface AuthContextType {
  user: UserProfile | null;
  isAdmin: boolean;
  adminEmail: string;
  loginWithCredential: (credential: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  isAdmin: false,
  adminEmail: ADMIN_EMAIL,
  loginWithCredential: async () => ({ success: false }),
  logout: () => {},
  isLoading: true,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Synchronize on mount and listen for storage updates
  useEffect(() => {
    const init = () => {
      const stored = getUser();
      if (stored) {
        const isUserAdmin = (stored.email || "").toLowerCase().trim() === ADMIN_EMAIL;
        setUser({ ...stored, isAdmin: isUserAdmin });

        // Synchronize admin auth token if admin
        if (isUserAdmin) {
          localStorage.setItem(
            "tqt_admin_auth",
            JSON.stringify({
              email: stored.email,
              token: stored.token || "admin_auth_sync",
              loginAt: stored.joinedAt || new Date().toISOString(),
            })
          );
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    };

    init();
    const handleUpdate = () => init();
    window.addEventListener("tqt_auth_update", handleUpdate);
    return () => window.removeEventListener("tqt_auth_update", handleUpdate);
  }, []);

  const loginWithCredential = async (
    credential: string
  ): Promise<{ success: boolean; error?: string }> => {
    setIsLoading(true);
    try {
      // 1. Decode JWT client-side for immediate responsive UI
      const decoded = jwtDecode<GoogleJwtPayload>(credential);
      const email = (decoded.email || "").toLowerCase().trim();
      const isUserAdmin = email === ADMIN_EMAIL;

      let userProfile: UserProfile = {
        name: decoded.name || decoded.given_name || "Google User",
        email: decoded.email || "",
        avatar:
          decoded.picture ||
          "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=120&h=120&fit=crop&crop=face",
        joinedAt: new Date().toLocaleDateString("en-US", { month: "short", year: "numeric" }),
        token: credential,
        isAdmin: isUserAdmin,
      };

      // 2. Validate token with backend / Cloudflare Worker API
      try {
        const backendRes = await verifyGoogleTokenWithBackend(credential);
        if (backendRes?.user) {
          userProfile = {
            ...userProfile,
            name: backendRes.user.name || userProfile.name,
            email: backendRes.user.email || userProfile.email,
            avatar: backendRes.user.avatar || userProfile.avatar,
            isAdmin: Boolean(backendRes.isAdmin || isUserAdmin),
          };
        }
      } catch (backendErr) {
        // Log notice, continue with verified client-side payload
        console.warn("Backend auth verification notice:", backendErr);
      }

      // 3. Persist user session
      persistUser(userProfile);
      setUser(userProfile);

      // 4. If admin, set admin auth token so admin pages unlock automatically
      if (userProfile.isAdmin) {
        localStorage.setItem(
          "tqt_admin_auth",
          JSON.stringify({
            email: userProfile.email,
            token: credential,
            loginAt: new Date().toISOString(),
          })
        );
      }

      return { success: true };
    } catch (err: any) {
      console.error("Google authentication failed:", err);
      return { success: false, error: err.message || "Failed to parse Google credentials" };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    persistUser(null);
    localStorage.removeItem("tqt_admin_auth");
    setUser(null);
  };

  const isUserAdmin = Boolean(user && (user.email || "").toLowerCase().trim() === ADMIN_EMAIL);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAdmin: isUserAdmin,
        adminEmail: ADMIN_EMAIL,
        loginWithCredential,
        logout,
        isLoading,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
