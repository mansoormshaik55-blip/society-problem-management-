import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { ExternalLink, ThumbsUp, CheckCircle, AlertOctagon } from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function TrackComplaint() {
  const { id } = useParams();
  const { user } = useAuth();
  const [complaint, setComplaint] = useState(null);

  const load = () => api.get(`/complaints/${id}`).then((res) => setComplaint(res.data.complaint));
  useEffect(() => { load(); }, [id]);

  if (!complaint) return <div className="p-8 text-center">Loading complaint...</div>;

  const handleVote = async () => {
    await api.post(`/complaints/${complaint._id}/vote`);
    load();
  };

  const handleVerify = async (status) => {
    await api.post(`/complaints/${complaint._id}/verify`, { status });
    load();
  };

  const handleEscalate = async () => {
    await api.post(`/complaints/${complaint._id}/escalate`);
    load();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-4">
        <div className="flex justify-between items-start flex-wrap gap-2">
          <div>
            <span className="text-xs font-bold text-emerald-600">{complaint.complaintCode}</span>
            <h2 className="text-2xl font-bold">{complaint.title}</h2>
          </div>
          <div className="flex gap-2">
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800">{complaint.priority}</span>
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800">{complaint.status}</span>
          </div>
        </div>

        {complaint.workerUpdateApproval?.status === "Pending" && (
          <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-300 text-sm text-amber-800 dark:text-amber-300">
            <b>Field update waiting for administrator approval:</b>{" "}
            {complaint.workerUpdateApproval.requestedStatus}
            {complaint.workerUpdateApproval.officerRemarks && ` - ${complaint.workerUpdateApproval.officerRemarks}`}
          </div>
        )}

        <p className="text-sm text-slate-500">
          {complaint.category} &bull; {complaint.locality} &bull; Registered: {new Date(complaint.createdAt).toLocaleString()}
        </p>
        <p className="text-slate-700 dark:text-slate-300">{complaint.description}</p>

        <a
          href={`https://www.google.com/maps/search/?api=1&query=${complaint.location.lat},${complaint.location.lng}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-600 hover:underline"
        >
          Open in Google Maps <ExternalLink size={14} />
        </a>

        <div className="grid sm:grid-cols-2 gap-4 pt-2">
          {complaint.beforePhotos?.[0] && (
            <div>
              <div className="text-xs font-semibold mb-1">Before Photo</div>
              <img src={complaint.beforePhotos[0]} alt="Before" className="rounded-xl border h-48 w-full object-cover" />
            </div>
          )}
          {complaint.afterPhotos?.[0] && (
            <div>
              <div className="text-xs font-semibold mb-1">After Resolution Photo</div>
              <img src={complaint.afterPhotos[0]} alt="After" className="rounded-xl border h-48 w-full object-cover" />
            </div>
          )}
        </div>

        {user && (
          <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button onClick={handleVote} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-sm hover:bg-slate-50 dark:hover:bg-slate-800">
              <ThumbsUp size={15} /> Upvote ({complaint.upvotes?.length || 0})
            </button>
            {complaint.status === "Resolved" && (
              <>
                <button onClick={() => handleVerify("Verified")} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 text-white text-sm">
                  <CheckCircle size={15} /> Verify Resolved
                </button>
                <button onClick={() => handleVerify("Disputed")} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-600 text-white text-sm">
                  Still Unresolved
                </button>
              </>
            )}
            {!["Resolved", "Community Verified"].includes(complaint.status) && !complaint.escalated && (
              <button onClick={handleEscalate} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-rose-300 text-rose-600 text-sm">
                <AlertOctagon size={15} /> Escalate
              </button>
            )}
          </div>
        )}
      </div>

      <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
        <h3 className="font-bold text-lg mb-4">Status Timeline</h3>
        <div className="space-y-4">
          {complaint.history?.map((h, i) => (
            <div key={i} className="border-l-2 border-emerald-500 pl-3">
              <div className="font-semibold text-sm">{h.status}</div>
              <div className="text-xs text-slate-500">{new Date(h.timestamp).toLocaleString()} &bull; {h.changedBy}</div>
              {h.note && <div className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{h.note}</div>}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
