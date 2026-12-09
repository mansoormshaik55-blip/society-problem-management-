import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import api from "../api/client";

export default function NeighbourhoodMap() {
  const [complaints, setComplaints] = useState([]);
  const [status, setStatus] = useState("");
  const [locality, setLocality] = useState("");
  const mapRef = useRef(null);
  const layerRef = useRef(null);
  const containerRef = useRef(null);

  useEffect(() => {
    api.get("/complaints", { params: { status, locality } }).then((res) => setComplaints(res.data.complaints || []));
  }, [status, locality]);

  useEffect(() => {
    if (mapRef.current) return;
    const map = L.map(containerRef.current).setView([12.9716, 77.5946], 12);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: "&copy; OpenStreetMap" }).addTo(map);
    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;
    return () => map.remove();
  }, []);

  useEffect(() => {
    if (!layerRef.current) return;
    layerRef.current.clearLayers();
    complaints.forEach((c) => {
      const color = ["Resolved", "Community Verified"].includes(c.status) ? "#10b981" : c.status === "Submitted" ? "#ef4444" : "#f59e0b";
      L.circleMarker([c.location.lat, c.location.lng], {
        radius: 9,
        fillColor: color,
        color: "#fff",
        weight: 2,
        fillOpacity: 0.9,
      })
        .bindPopup(`<b>${c.complaintCode}</b><br>${c.title}<br><i>${c.status}</i><br><a href="/track/${c._id}" style="color:#059669">Track Issue</a>`)
        .addTo(layerRef.current);
    });
  }, [complaints]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <h2 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">Interactive Neighbourhood Map</h2>
        <div className="flex gap-2">
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="px-3 py-1.5 rounded-lg border text-sm dark:bg-slate-800 dark:border-slate-700">
            <option value="">All Statuses</option>
            {["Submitted", "Under Review", "Assigned to Department", "Work in Progress", "Resolved", "Community Verified"].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <select value={locality} onChange={(e) => setLocality(e.target.value)} className="px-3 py-1.5 rounded-lg border text-sm dark:bg-slate-800 dark:border-slate-700">
            <option value="">All Localities</option>
            {["Indiranagar", "Koramangala", "Jayanagar", "Whitefield", "HSR Layout", "Malleshwaram"].map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
      </div>
      <div ref={containerRef} className="h-[520px] w-full rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm" />
    </div>
  );
}
