import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import path from "path";
import { connectDB } from "./config/db.js";
import adminRoutes from "./routes/admin.js";
import aiRoutes from "./routes/ai.js";
import authRoutes from "./routes/auth.js";
import complaintRoutes from "./routes/complaints.js";
import publicRoutes from "./routes/public.js";
import workerRoutes from "./routes/worker.js";
import { runSeed } from "./seed.js";

dotenv.config();

if (!process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET must be set in the server environment");
}

const app = express();
app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.resolve("uploads")));

app.get("/api/health", (_req, res) => res.json({ status: "ok", app: "NagarLoop" }));
app.use("/api/auth", authRoutes);
app.use("/api/complaints", complaintRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/worker", workerRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/public", publicRoutes);

const PORT = process.env.PORT || 5000;
connectDB()
  .then(runSeed)
  .then(() => {
    app.listen(PORT, () => console.log(`NagarLoop API running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
  });
