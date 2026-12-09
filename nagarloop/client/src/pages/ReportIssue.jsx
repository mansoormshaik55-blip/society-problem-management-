import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Mic, Sparkles, AlertTriangle, Crosshair } from "lucide-react";
import api from "../api/client";
import MapPicker from "../components/MapPicker";
import { useAuth } from "../context/AuthContext";

const CATEGORIES = [
  "Potholes and damaged roads",
  "Garbage accumulation and black spots",
  "Streetlight failures",
  "Water supply and leakage",
  "Sewage and drainage overflow",
  "Power outages and hanging wires",
  "Fallen trees and branches",
  "Stray animals",
  "Footpath encroachment",
  "Traffic signals and congestion",
  "Mosquitoes and fogging requirements",
  "Other civic problems",
];

export default function ReportIssue() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [form, setForm] = useState({
    title: "",
    category: CATEGORIES[0],
    description: "",
    locality: params.get("locality") || "Indiranagar",
    landmark: "",
    lat: Number(params.get("lat")) || 12.9784,
    lng: Number(params.get("lng")) || 77.6408,
    anonymous: false,
  });
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [aiInfo, setAiInfo] = useState(null);
  const [duplicates, setDuplicates] = useState([]);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!form.title && !form.description) return;
    const timer = setTimeout(() => {
      api.post("/ai/analyze", form).then((res) => setAiInfo(res.data)).catch(() => {});
      api.post("/ai/duplicates", form).then((res) => setDuplicates(res.data.duplicates || [])).catch(() => {});
    }, 500);
    return () => clearTimeout(timer);
  }, [form.title, form.description, form.category, form.lat, form.lng]);

  const startVoice = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return alert("Speech recognition not supported in this browser.");
    const rec = new SpeechRecognition();
    rec.lang = "en-IN";
    setListening(true);
    rec.onresult = (e) => {
      const text = e.results[0][0].transcript;
      setForm((f) => ({ ...f, description: (f.description ? f.description + " " : "") + text }));
      setListening(false);
    };
    rec.onerror = () => setListening(false);
    rec.start();
  };

  const detectGps = () => {
    navigator.geolocation?.getCurrentPosition((pos) => {
      setForm((f) => ({ ...f, lat: Number(pos.coords.latitude.toFixed(6)), lng: Number(pos.coords.longitude.toFixed(6)) }));
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return navigate("/login");
    setError("");
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => fd.append(k, v));
      if (photo) fd.append("photo", photo);
      const res = await api.post("/complaints", fd);
      navigate(`/track/${res.data.complaint._id}`);
    } catch (err) {
      setError(err.response?.data?.error || "Failed to submit complaint");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="p-6 sm:p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <h2 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400 mb-6">Report a Civic Issue</h2>
        {error && <div className="mb-4 p-3 rounded-lg bg-rose-100 text-rose-700 text-sm">{error}</div>}

        {aiInfo && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800 text-xs flex items-center justify-between flex-wrap gap-2">
            <span className="flex items-center gap-1.5 font-medium text-emerald-800 dark:text-emerald-300">
              <Sparkles size={15} /> Smart Routing: <b>{aiInfo.suggestedDepartment}</b> &bull; Priority: <b>{aiInfo.priority}</b>
            </span>
          </div>
        )}

        {duplicates.length > 0 && (
          <div className="mb-4 p-3 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-300 text-xs space-y-1">
            <div className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
              <AlertTriangle size={15} /> Possible Duplicate Complaints Nearby:
            </div>
            {duplicates.map((d) => (
              <div key={d.complaintId}>
                {d.complaintCode} — {d.title} ({d.distanceMeters}m away, {d.similarityScore}% match)
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input placeholder="Issue Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required className="w-full px-3 py-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
          <div className="grid sm:grid-cols-2 gap-4">
            <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700">
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select value={form.locality} onChange={(e) => setForm({ ...form, locality: e.target.value })} className="w-full px-3 py-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700">
              {["Indiranagar", "Koramangala", "Jayanagar", "Whitefield", "HSR Layout", "Malleshwaram"].map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-sm font-medium">Description</label>
              <button type="button" onClick={startVoice} className="text-xs inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-teal-50 text-teal-700 hover:bg-teal-100">
                <Mic size={14} /> {listening ? "Listening..." : "Voice-to-Text"}
              </button>
            </div>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required className="w-full px-3 py-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
          </div>
          <input placeholder="Nearby Landmark" value={form.landmark} onChange={(e) => setForm({ ...form, landmark: e.target.value })} className="w-full px-3 py-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-sm font-medium">Pin Exact Location</label>
              <button type="button" onClick={detectGps} className="text-xs inline-flex items-center gap-1 text-emerald-600 font-semibold">
                <Crosshair size={14} /> Detect GPS
              </button>
            </div>
            <MapPicker lat={form.lat} lng={form.lng} onChange={(lat, lng) => setForm((f) => ({ ...f, lat, lng }))} />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Upload Photo</label>
            <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files[0]; setPhoto(f); if (f) setPreview(URL.createObjectURL(f)); }} className="w-full text-sm" />
            {preview && <img src={preview} alt="Preview" className="mt-2 h-36 rounded-lg object-cover border" />}
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={form.anonymous} onChange={(e) => setForm({ ...form, anonymous: e.target.checked })} />
            Report anonymously
          </label>
          <button type="submit" className="w-full py-3 rounded-xl bg-emerald-600 text-white font-semibold hover:bg-emerald-700">Submit Civic Report</button>
        </form>
      </div>
    </div>
  );
}
