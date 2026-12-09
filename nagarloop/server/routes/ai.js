import express from "express";
import { Complaint } from "../models/index.js";
import { aiAssistPrompt, detectDuplicates, smartRouteAndPrioritize } from "../services/aiService.js";

const router = express.Router();

router.post("/analyze", (req, res) => {
  const result = smartRouteAndPrioritize(req.body || {});
  res.json(result);
});

router.post("/duplicates", async (req, res) => {
  const { title = "", description = "", category = "", lat, lng } = req.body;
  if (!lat || !lng) return res.json({ duplicates: [] });
  const existing = await Complaint.find().select("complaintCode title description category location status");
  const duplicates = detectDuplicates({ title, description, category, lat, lng }, existing);
  res.json({ duplicates });
});

router.post("/assist", async (req, res) => {
  const { query = "" } = req.body;
  const suggestion = await aiAssistPrompt(query);
  res.json(suggestion);
});

export default router;
