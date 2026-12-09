import express from "express";
import { Announcement, Complaint, Department, Locality, Notification, Post, Project, User } from "../models/index.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.get("/overview", async (_req, res) => {
  const [total, resolved, inProgress, localities, citizens, announcements] = await Promise.all([
    Complaint.countDocuments(),
    Complaint.countDocuments({ status: { $in: ["Resolved", "Community Verified"] } }),
    Complaint.countDocuments({ status: { $in: ["Under Review", "Assigned to Department", "Work in Progress"] } }),
    Locality.countDocuments(),
    User.countDocuments({ role: "citizen" }),
    Announcement.find().sort({ createdAt: -1 }).limit(5),
  ]);
  res.json({
    stats: { total, resolved, inProgress, activeLocalities: localities, citizenParticipation: citizens },
    announcements,
  });
});

router.get("/health-scores", async (_req, res) => {
  const localities = await Locality.find();
  const complaints = await Complaint.find();

  const scores = localities.map((loc) => {
    const locComplaints = complaints.filter((c) => c.locality === loc.name);
    const total = locComplaints.length;
    const resolved = locComplaints.filter((c) => ["Resolved", "Community Verified"].includes(c.status)).length;
    const unresolved = total - resolved;
    const resolutionRate = total ? Math.round((resolved / total) * 100) : 100;
    const score = Math.max(0, Math.min(100, Math.round(70 + (resolutionRate - 50) * 0.4 - unresolved * 4)));
    return {
      locality: loc.name,
      score,
      total,
      resolved,
      unresolved,
      resolutionRate,
      waterloggingRisk: loc.waterloggingRisk,
    };
  });

  res.json({ scores: scores.sort((a, b) => b.score - a.score) });
});

router.get("/directory", async (_req, res) => {
  const departments = await Department.find();
  res.json({
    departments,
    emergencies: [
      { name: "National Emergency", number: "112" },
      { name: "Fire & Rescue", number: "101" },
      { name: "Ambulance", number: "108" },
      { name: "BBMP Control Room", number: "1533" },
      { name: "BESCOM Electricity Helpline", number: "1912" },
    ],
  });
});

router.get("/projects", async (_req, res) => {
  res.json({ projects: await Project.find().sort({ createdAt: -1 }) });
});

router.get("/rain-alerts", async (_req, res) => {
  const waterlogging = await Complaint.find({
    category: "Sewage and drainage overflow",
  }).sort({ createdAt: -1 });
  const localities = await Locality.find({ waterloggingRisk: { $in: ["Moderate", "High"] } });
  res.json({ waterlogging, riskLocalities: localities });
});

router.get("/community", async (_req, res) => {
  const posts = await Post.find().populate("userId", "name locality").sort({ createdAt: -1 });
  res.json({ posts });
});

router.post("/community", requireAuth, async (req, res) => {
  const { title, content, locality } = req.body;
  const post = await Post.create({
    userId: req.user._id,
    title,
    content,
    locality: locality || req.user.locality,
  });
  res.status(201).json({ post });
});

router.post("/community/:id/vote", requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  if (!post.upvotes.some((u) => u.toString() === req.user._id.toString())) {
    post.upvotes.push(req.user._id);
    await post.save();
  }
  res.json({ upvotesCount: post.upvotes.length });
});

router.post("/community/:id/comment", requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ error: "Post not found" });
  post.comments.push({ userId: req.user._id, authorName: req.user.name, text: req.body.text });
  await post.save();
  res.json({ post });
});

router.get("/leaderboard", async (_req, res) => {
  const leaders = await User.find({ role: "citizen" })
    .select("name locality points badges")
    .sort({ points: -1 })
    .limit(10);
  res.json({ leaders });
});

router.get("/notifications", requireAuth, async (req, res) => {
  const notifications = await Notification.find({ userId: req.user._id }).sort({ createdAt: -1 });
  res.json({ notifications });
});

router.post("/notifications/read", requireAuth, async (req, res) => {
  await Notification.updateMany({ userId: req.user._id, isRead: false }, { isRead: true });
  res.json({ ok: true });
});

export default router;
