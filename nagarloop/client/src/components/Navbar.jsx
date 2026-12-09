import { Link, useNavigate } from "react-router-dom";
import { Leaf, Moon, Sun, Globe, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useLang } from "../context/LanguageContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggleDark } = useTheme();
  const { lang, setLang, t } = useLang();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-emerald-700 dark:text-emerald-400">
          <span className="p-1.5 rounded-lg bg-emerald-600 text-white"><Leaf size={20} /></span>
          <span>{t("brand")}</span>
        </Link>

        <div className="hidden md:flex items-center gap-5 text-sm font-medium">
          <Link to="/map" className="hover:text-emerald-600">{t("exploreMap")}</Link>
          <Link to="/report" className="hover:text-emerald-600">{t("reportIssue")}</Link>
          <Link to="/community" className="hover:text-emerald-600">{t("community")}</Link>
          <Link to="/civic-hub" className="hover:text-emerald-600">{t("civicHub")}</Link>
          {user?.role === "citizen" && <Link to="/dashboard" className="hover:text-emerald-600">{t("dashboard")}</Link>}
          {(user?.role === "worker" || user?.role === "admin") && (
            <Link to="/worker" className="text-teal-600 dark:text-teal-400 font-semibold">{t("workerPortal")}</Link>
          )}
          {user?.role === "admin" && (
            <Link to="/admin" className="text-emerald-700 dark:text-emerald-400 font-semibold">{t("adminPortal")}</Link>
          )}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1 text-xs">
            <Globe size={14} className="text-emerald-600" />
            <select
              value={lang}
              onChange={(e) => setLang(e.target.value)}
              className="bg-transparent outline-none cursor-pointer"
            >
              <option value="en">EN</option>
              <option value="kn">KN</option>
              <option value="hi">HI</option>
            </select>
          </div>

          <button onClick={toggleDark} className="p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Toggle theme">
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {user ? (
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
                {user.name}
              </span>
              <button onClick={handleLogout} className="p-2 text-slate-500 hover:text-rose-600" title={t("logout")}>
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link to="/login" className="px-3 py-1.5 rounded-lg text-sm font-medium hover:bg-slate-100 dark:hover:bg-slate-800">
                {t("login")}
              </Link>
              <Link to="/register" className="px-3 py-1.5 rounded-lg text-sm font-medium bg-emerald-600 text-white hover:bg-emerald-700">
                {t("register")}
              </Link>
            </div>
          )}
        </div>

        <button onClick={() => setOpen(!open)} className="md:hidden p-2">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="md:hidden px-4 pb-4 space-y-2 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <Link to="/map" onClick={() => setOpen(false)} className="block py-2">{t("exploreMap")}</Link>
          <Link to="/report" onClick={() => setOpen(false)} className="block py-2">{t("reportIssue")}</Link>
          <Link to="/community" onClick={() => setOpen(false)} className="block py-2">{t("community")}</Link>
          <Link to="/civic-hub" onClick={() => setOpen(false)} className="block py-2">{t("civicHub")}</Link>
          {user?.role === "citizen" && <Link to="/dashboard" onClick={() => setOpen(false)} className="block py-2">{t("dashboard")}</Link>}
          {(user?.role === "worker" || user?.role === "admin") && <Link to="/worker" onClick={() => setOpen(false)} className="block py-2 font-semibold text-teal-600">{t("workerPortal")}</Link>}
          {user?.role === "admin" && <Link to="/admin" onClick={() => setOpen(false)} className="block py-2 font-semibold text-emerald-600">{t("adminPortal")}</Link>}
          {!user ? (
            <div className="flex gap-2 pt-2">
              <Link to="/login" onClick={() => setOpen(false)} className="flex-1 text-center py-2 border rounded-lg">{t("login")}</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="flex-1 text-center py-2 bg-emerald-600 text-white rounded-lg">{t("register")}</Link>
            </div>
          ) : (
            <button onClick={handleLogout} className="w-full text-left py-2 text-rose-600">{t("logout")}</button>
          )}
        </div>
      )}
    </nav>
  );
}
