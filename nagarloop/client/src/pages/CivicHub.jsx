import { useEffect, useState } from "react";
import { Activity, PhoneCall, CloudRain, HardHat, Trophy } from "lucide-react";
import api from "../api/client";

export default function CivicHub() {
  const [scores, setScores] = useState([]);
  const [directory, setDirectory] = useState({ departments: [], emergencies: [] });
  const [projects, setProjects] = useState([]);
  const [rain, setRain] = useState({ waterlogging: [], riskLocalities: [] });
  const [leaders, setLeaders] = useState([]);

  useEffect(() => {
    api.get("/public/health-scores").then((r) => setScores(r.data.scores || []));
    api.get("/public/directory").then((r) => setDirectory(r.data));
    api.get("/public/projects").then((r) => setProjects(r.data.projects || []));
    api.get("/public/rain-alerts").then((r) => setRain(r.data));
    api.get("/public/leaderboard").then((r) => setLeaders(r.data.leaders || []));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">
      {/* Neighbourhood Health Score */}
      <section>
        <h2 className="text-2xl font-bold flex items-center gap-2 text-emerald-700 dark:text-emerald-400 mb-4">
          <Activity /> Neighbourhood Health Score (0–100)
        </h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {scores.map((s) => (
            <div key={s.locality} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="flex justify-between items-center">
                <h3 className="font-bold text-lg">{s.locality}</h3>
                <span className="text-2xl font-extrabold text-emerald-600">{s.score}</span>
              </div>
              <div className="text-xs text-slate-500 mt-1">
                Resolution Rate: {s.resolutionRate}% &bull; Unresolved: {s.unresolved} &bull; Flood Risk: {s.waterloggingRisk}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Rain & Waterlogging Alerts */}
      <section>
        <h2 className="text-xl font-bold flex items-center gap-2 text-sky-600 mb-3">
          <CloudRain /> Rain &amp; Waterlogging Alerts
        </h2>
        <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-sm">
          <p className="text-slate-500">High/Moderate risk localities: {rain.riskLocalities.map((l) => `${l.name} (${l.waterloggingRisk})`).join(", ") || "None"}</p>
          <p>Citizen-reported drainage/waterlogging incidents: <b>{rain.waterlogging.length}</b></p>
        </div>
      </section>

      {/* Public Infrastructure Projects */}
      <section>
        <h2 className="text-xl font-bold flex items-center gap-2 text-emerald-700 dark:text-emerald-400 mb-3">
          <HardHat /> Public Infrastructure &amp; Project Tracker
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {projects.map((p) => (
            <div key={p._id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              <div className="text-xs font-semibold text-teal-600">{p.status} &bull; {p.location}</div>
              <h3 className="font-bold">{p.name}</h3>
              <p className="text-xs text-slate-500 mt-1">{p.description}</p>
              <div className="text-xs text-slate-400 mt-2">Expected Completion: {p.expectedCompletion}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Civic Directory & Emergency Helplines */}
      <section className="grid lg:grid-cols-2 gap-6">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2 text-rose-600 mb-3">
            <PhoneCall /> Emergency Helplines
          </h2>
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
            {directory.emergencies.map((e) => (
              <div key={e.number} className="flex justify-between text-sm border-b border-slate-100 dark:border-slate-800 pb-1.5">
                <span>{e.name}</span>
                <span className="font-bold text-rose-600">{e.number}</span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-xl font-bold flex items-center gap-2 text-amber-600 mb-3">
            <Trophy /> Citizen Leaderboard
          </h2>
          <div className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
            {leaders.map((l, idx) => (
              <div key={l._id} className="flex justify-between text-sm border-b border-slate-100 dark:border-slate-800 pb-1.5">
                <span>#{idx + 1} {l.name} ({l.locality})</span>
                <span className="font-bold text-emerald-600">{l.points} pts</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
