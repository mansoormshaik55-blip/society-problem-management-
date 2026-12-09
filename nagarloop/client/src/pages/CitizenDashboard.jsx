import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Award, Bell } from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    api.get("/complaints/mine").then((res) => setComplaints(res.data.complaints || []));
    api.get("/public/notifications").then((res) => setNotifications(res.data.notifications || []));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <div className="flex flex-wrap justify-between items-center gap-4 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <div>
          <h2 className="text-2xl font-bold">Welcome, {user?.name}</h2>
          <p className="text-sm text-slate-500">Locality: {user?.locality} &bull; Contribution Points: <b className="text-emerald-600">{user?.points || 0}</b></p>
        </div>
        <div className="flex flex-wrap gap-2">
          {user?.badges?.map((b) => (
            <span key={b} className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">
              <Award size={14} /> {b}
            </span>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-3">
          <h3 className="font-bold text-lg">My Submitted Complaints</h3>
          {complaints.map((c) => (
            <div key={c._id} className="p-4 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex justify-between items-center">
              <div>
                <div className="text-xs font-bold text-emerald-600">{c.complaintCode}</div>
                <div className="font-semibold">{c.title}</div>
                <div className="text-xs text-slate-500">{c.status} &bull; {new Date(c.createdAt).toLocaleDateString()}</div>
              </div>
              <Link to={`/track/${c._id}`} className="px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-xs font-semibold">Track</Link>
            </div>
          ))}
        </div>

        <div className="space-y-3">
          <h3 className="font-bold text-lg flex items-center gap-2"><Bell size={18} /> Notifications</h3>
          <div className="space-y-2">
            {notifications.map((n) => (
              <div key={n._id} className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs">
                {n.message}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
