import express from "express";
import { Complaint, Notification, User } from "../models/index.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { upload } from "../middleware/upload.js";

const router = express.Router();

router.use(requireAuth, requireRole("worker", "admin"));

router.get("/tasks", async (req, res) => {
  const filter = req.user.role === "worker" ? { assignedWorkerId: req.user._id } : {};
  const tasks = await Complaint.find(filter)
    .populate("departmentId", "name")
    .sort({ createdAt: -1 });

  const pending = tasks.filter((t) => !["Resolved", "Community Verified"].includes(t.status));
  const completed = tasks.filter((t) => ["Resolved", "Community Verified"].includes(t.status));
  res.json({ pending, completed });
});

router.patch("/tasks/:id", upload.single("afterPhoto"), async (req, res) => {
  const complaint = await Complaint.findById(req.params.id);
  if (!complaint) return res.status(404).json({ error: "Task not found" });
  if (
    req.user.role === "worker" &&
    complaint.assignedWorkerId?.toString() !== req.user._id.toString()
  ) {
    return res.status(403).json({ error: "Not assigned to you" });
  }
  if (complaint.workerUpdateApproval?.status === "Pending") {
    return res.status(400).json({ error: "An update is already waiting for administrator approval" });
  }

  const { status, officerRemarks } = req.body;
  if (!status) return res.status(400).json({ error: "Status update is required" });

  complaint.workerUpdateApproval = {
    status: "Pending",
    requestedStatus: status,
    officerRemarks: officerRemarks || "",
    afterPhotos: req.file ? [`/uploads/${req.file.filename}`] : [],
    submittedBy: req.user._id,
    submittedAt: new Date(),
    adminRemarks: "",
    decidedBy: null,
    decidedAt: null,
  };
  complaint.history.push({
    status: complaint.status,
    changedBy: req.user.name,
    note: `Submitted "${status}" update for administrator approval`,
  });

  await complaint.save();
  const admins = await User.find({ role: "admin" }).select("_id");
  await Notification.insertMany(
    admins.map((admin) => ({
      userId: admin._id,
      type: "approval",
      message: `Worker update for ${complaint.complaintCode} is waiting for approval: "${status}".`,
    }))
  );

  res.json({ complaint });
});

export default router;
