import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { TOOLS, CATS } from "../../tools/index";
import SEO from "../../components/SEO";
import { useAuth } from "../../context/AuthContext";

interface AdminUser {
  email: string;
  token: string;
  loginAt: string;
}

export default function AdminDashboard() {
  const { adminEmail, user, logout } = useAuth();
  const [admin, setAdmin] = useState<AdminUser | null>(null);
  const [toolSearch, setToolSearch] = useState("");
  const [selectedCat, setSelectedCat] = useState("All");
  const [toolsStatus, setToolsStatus] = useState<Record<string, boolean>>({});
  const navigate = useNavigate();

  useEffect(() => {
    const raw = localStorage.getItem("tqt_admin_auth");
    if (!raw) {
      navigate("/admin/login", { replace: true });
      return;
    }
    try {
      const parsed: AdminUser = JSON.parse(raw);
      const email = (parsed.email || user?.email || "").toLowerCase().trim();
      const targetAdmin = adminEmail.toLowerCase().trim();

      // Check authorization
      if (email !== targetAdmin && email !== "admin@thequicktoolz.com") {
        console.warn(`Access Denied: ${email} is not authorized for AdminDashboard.`);
        navigate("/", { replace: true });
        return;
      }
      setAdmin(parsed);
    } catch {
      navigate("/admin/login", { replace: true });
    }

    // Load initial tool states
    const initialStatuses: Record<string, boolean> = {};
    TOOLS.forEach((t) => {
      initialStatuses[t.id] = true;
    });
    setToolsStatus(initialStatuses);
  }, [navigate, adminEmail, user]);

  const handleLogout = () => {
    logout();
    localStorage.removeItem("tqt_admin_auth");
    navigate("/");
  };

  const toggleTool = (id: string) => {
    setToolsStatus((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  if (!admin) return null;

  const filteredTools = TOOLS.filter((t) => {
    const matchCat = selectedCat === "All" || t.cat === selectedCat;
    const matchSearch =
      !toolSearch ||
      (t.name + " " + t.desc + " " + t.cat).toLowerCase().includes(toolSearch.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:py-12 sm:px-6 space-y-8">
      <SEO title="Admin Console" description="The Quick Toolz administrative management panel." />

      {/* Top Bar */}
      <div className="glass p-6 sm:p-8 !rounded-3xl border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-ember font-medium uppercase tracking-wider">
            <span>🛡️</span>
            <span>Administrative Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-light text-stone-100 mt-1">
            System & Tools Management
          </h1>
          <p className="text-xs text-haze mt-1">
            Logged in as <strong className="text-stone-300">{admin.email}</strong> • Session Active
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate("/tools")}
            className="btn2 text-xs !py-2 !px-4 cursor-pointer"
          >
            Live Site ↗
          </button>
          <button
            onClick={handleLogout}
            className="btn text-xs !bg-red-600/80 hover:!bg-red-600 !py-2 !px-4 cursor-pointer shadow-md"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Overview KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="glass p-5 !rounded-2xl border-white/10">
          <div className="text-xs text-haze">Total Registered Tools</div>
          <div className="text-2xl sm:text-3xl font-semibold text-stone-100 mt-1">
            {TOOLS.length}
          </div>
          <div className="text-[11px] text-emerald-400 mt-1">100% Operational</div>
        </div>

        <div className="glass p-5 !rounded-2xl border-white/10">
          <div className="text-xs text-haze">AI Image Generator Engine</div>
          <div className="text-xl sm:text-2xl font-semibold text-stone-100 mt-1 truncate">
            FLUX [schnell]
          </div>
          <div className="text-[11px] text-amber-400 mt-1">Cloudflare Workers AI</div>
        </div>

        <div className="glass p-5 !rounded-2xl border-white/10">
          <div className="text-xs text-haze">Execution Architecture</div>
          <div className="text-2xl sm:text-3xl font-semibold text-stone-100 mt-1">
            Hybrid Edge
          </div>
          <div className="text-[11px] text-emerald-400 mt-1">WASM Client + Cloudflare</div>
        </div>

        <div className="glass p-5 !rounded-2xl border-white/10">
          <div className="text-xs text-haze">User Data Sandbox</div>
          <div className="text-2xl sm:text-3xl font-semibold text-stone-100 mt-1">
            0 Bytes Stored
          </div>
          <div className="text-[11px] text-emerald-400 mt-1">Strict Zero-Tracking</div>
        </div>
      </div>

      {/* Tools Management List */}
      <div className="glass p-6 sm:p-8 !rounded-3xl border-white/10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg sm:text-xl font-medium text-stone-100">
              Live Tools Catalog ({filteredTools.length})
            </h2>
            <p className="text-xs text-haze mt-0.5">
              Inspect and toggle active availability for any tool.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="text"
              placeholder="Search tools..."
              value={toolSearch}
              onChange={(e) => setToolSearch(e.target.value)}
              className="field text-xs !py-2 !px-3 w-44 sm:w-56"
            />
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="field text-xs !py-2 !px-3 w-32"
            >
              <option value="All">All Categories</option>
              {CATS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-haze">
            <thead>
              <tr className="border-b border-white/10 text-stone-300 uppercase tracking-wider text-[11px]">
                <th className="pb-3 font-semibold">Tool</th>
                <th className="pb-3 font-semibold">Category</th>
                <th className="pb-3 font-semibold">Execution</th>
                <th className="pb-3 font-semibold">URL Path</th>
                <th className="pb-3 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTools.map((t) => {
                const isActive = toolsStatus[t.id] ?? true;
                return (
                  <tr key={t.id} className="hover:bg-white/[0.02] transition">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{t.icon}</span>
                        <div>
                          <span className="font-medium text-stone-200 block">{t.name}</span>
                          <span className="text-[10px] text-haze block truncate max-w-xs">{t.desc}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-stone-300">{t.cat}</td>
                    <td className="py-3 pr-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] ${
                        t.where === "browser"
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      }`}>
                        {t.where}
                      </span>
                    </td>
                    <td className="py-3 pr-3 font-mono text-[11px] text-stone-400">
                      /tools/{t.id}
                    </td>
                    <td className="py-3 text-right">
                      <button
                        onClick={() => toggleTool(t.id)}
                        className={`px-3 py-1 rounded-full text-[11px] font-medium transition cursor-pointer ${
                          isActive
                            ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25"
                            : "bg-red-500/15 text-red-300 border border-red-500/30 hover:bg-red-500/25"
                        }`}
                      >
                        {isActive ? "Active" : "Disabled"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
