const CATEGORY_DEPARTMENT_MAP = {
  "Potholes and damaged roads": "Road & Infrastructure Dept",
  "Garbage accumulation and black spots": "Waste Management Dept",
  "Streetlight failures": "Electrical & Streetlights Dept",
  "Water supply and leakage": "Water Supply & Sewerage Board",
  "Sewage and drainage overflow": "Water Supply & Sewerage Board",
  "Power outages and hanging wires": "Electrical & Streetlights Dept",
  "Fallen trees and branches": "Forest & Parks Dept",
  "Stray animals": "Public Health & Animal Welfare",
  "Footpath encroachment": "Traffic & Enforcement Dept",
  "Traffic signals and congestion": "Traffic & Enforcement Dept",
  "Mosquitoes and fogging requirements": "Public Health & Animal Welfare",
  "Other civic problems": "General Civic Cell",
};

const CRITICAL_KEYWORDS = ["hanging wire", "live wire", "sparking", "flood", "collapse", "accident", "open manhole", "dead"];
const HIGH_KEYWORDS = ["overflow", "blocked", "outage", "broken", "leakage", "pothole", "garbage"];

export function smartRouteAndPrioritize({ category, description = "", title = "" }) {
  const text = `${title} ${description}`.toLowerCase();
  const suggestedDepartment = CATEGORY_DEPARTMENT_MAP[category] || "General Civic Cell";

  let priority = "Medium";
  if (CRITICAL_KEYWORDS.some((kw) => text.includes(kw))) priority = "Critical";
  else if (HIGH_KEYWORDS.some((kw) => text.includes(kw))) priority = "High";
  else if (text.length < 25) priority = "Low";

  return {
    suggestedDepartment,
    priority,
    hazardFlag: priority === "Critical",
  };
}

export function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function textSimilarity(a = "", b = "") {
  const tokensA = new Set(a.toLowerCase().split(/\W+/).filter((w) => w.length > 2));
  const tokensB = new Set(b.toLowerCase().split(/\W+/).filter((w) => w.length > 2));
  if (!tokensA.size || !tokensB.size) return 0;
  let intersection = 0;
  for (const t of tokensA) if (tokensB.has(t)) intersection++;
  return intersection / (tokensA.size + tokensB.size - intersection);
}

export function detectDuplicates(newIssue, existingComplaints) {
  const matches = [];
  for (const c of existingComplaints) {
    if (c.status === "Community Verified") continue;
    const dist = haversineMeters(
      Number(newIssue.lat),
      Number(newIssue.lng),
      c.location.lat,
      c.location.lng
    );
    const sim = textSimilarity(`${newIssue.title} ${newIssue.description}`, `${c.title} ${c.description}`);
    const sameCat = c.category === newIssue.category ? 0.25 : 0;
    const score = Math.min(0.99, sim * 0.65 + (dist < 250 ? 0.3 : 0) + sameCat);
    if (dist <= 500 && score >= 0.35) {
      matches.push({
        complaintId: c._id,
        complaintCode: c.complaintCode,
        title: c.title,
        distanceMeters: Math.round(dist),
        similarityScore: Math.round(score * 100),
      });
    }
  }
  return matches.sort((a, b) => b.similarityScore - a.similarityScore).slice(0, 3);
}

export async function aiAssistPrompt(query) {
  const q = query.toLowerCase();
  let suggestedCategory = "Other civic problems";
  if (q.includes("pothole") || q.includes("road")) suggestedCategory = "Potholes and damaged roads";
  else if (q.includes("garbage") || q.includes("trash") || q.includes("waste")) suggestedCategory = "Garbage accumulation and black spots";
  else if (q.includes("light") || q.includes("dark")) suggestedCategory = "Streetlight failures";
  else if (q.includes("water") || q.includes("pipe")) suggestedCategory = "Water supply and leakage";
  else if (q.includes("drain") || q.includes("sewage") || q.includes("flood")) suggestedCategory = "Sewage and drainage overflow";
  else if (q.includes("wire") || q.includes("power")) suggestedCategory = "Power outages and hanging wires";

  const dept = CATEGORY_DEPARTMENT_MAP[suggestedCategory];
  return {
    suggestedCategory,
    suggestedDepartment: dept,
    improvedDescription: `Civic issue reported: ${query.trim()}. Requesting ${dept} inspection and timely resolution.`,
    tip: "Include a clear photo and nearby landmark to speed up field verification.",
  };
}
