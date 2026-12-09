import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CheckCircle2, MapPin, ShieldCheck, Sparkles, Megaphone } from "lucide-react";
import api from "../api/client";
import { useLang } from "../context/LanguageContext";

export default function Home() {
  const { t } = useLang();
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    api.get("/public/overview").then((res) => setOverview(res.data)).catch(() => {});
  }, []);

  const stats = overview?.stats || { total: 0, resolved: 0, inProgress: 0, activeLocalities: 6, citizenParticipation: 0 };

  return (
    <div className="space-y-12 pb-12">
      {/* Hero */}
      <section className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-16 grid lg:grid-cols-2 gap-10 items-center">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
              <Sparkles size={14} /> AI-Powered Civic Engagement Platform
            </span>
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {t("tagline")}
            </h1>
            <p className="text-lg text-slate-600 dark:text-slate-300">
              NagarLoop connects citizens, field workers, and municipal departments with smart duplicate detection, live neighbourhood maps, and community-verified resolutions.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link to="/report" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition">
                {t("reportIssue")} <ArrowRight size={18} />
              </Link>
              <Link to="/map" className="inline-flex items-center gap-2 px-6 py-3 rounded-xl border border-emerald-600 text-emerald-700 dark:text-emerald-400 font-semibold hover:bg-emerald-50 dark:hover:bg-slate-800 transition">
                <MapPin size={18} /> {t("exploreMap")}
              </Link>
            </div>
            <p className="text-xs text-slate-500">
              * Demonstration platform for civic PBL &amp; prototype evaluation; not an official government portal.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Total Reported", value: stats.total, color: "text-emerald-600" },
              { label: "Issues Resolved", value: stats.resolved, color: "text-teal-600" },
              { label: "In Progress", value: stats.inProgress, color: "text-amber-600" },
              { label: "Active Localities", value: stats.activeLocalities, color: "text-sky-600" },
            ].map((s) => (
              <div key={s.label} className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className={`text-3xl font-extrabold ${s.color}`}>{s.value}</div>
                <div className="text-sm text-slate-600 dark:text-slate-400 mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Announcements */}
      {overview?.announcements?.length > 0 && (
        <section className="max-w-7xl mx-auto px-4">
          <div className="flex items-center gap-2 mb-4">
            <Megaphone className="text-emerald-600" size={20} />
            <h2 className="text-xl font-bold">Important Civic Announcements</h2>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            {overview.announcements.map((a) => (
              <div key={a._id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="text-xs font-semibold text-emerald-600 mb-1">{a.locality}</div>
                <h3 className="font-bold text-lg">{a.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">{a.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4">
        <h2 className="text-2xl font-bold mb-6">How NagarLoop Works</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: MapPin, title: "1. Smart Reporting", desc: "Pin the exact location, use voice-to-text, and let AI route & check duplicates." },
            { icon: ShieldCheck, title: "2. Department & Worker Action", desc: "Field workers update progress and upload before-and-after proof photos." },
            { icon: CheckCircle2, title: "3. Community Verification", desc: "Citizens verify completed work, earn points, and boost Neighbourhood Health Scores." },
          ].map((item) => (
            <div key={item.title} className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
              <item.icon className="text-emerald-600 mb-3" size={28} />
              <h3 className="font-bold text-lg mb-2">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
