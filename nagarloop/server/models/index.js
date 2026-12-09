import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["citizen", "worker", "admin"], default: "citizen" },
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Department", default: null },
    locality: { type: String, default: "Indiranagar" },
    points: { type: Number, default: 0 },
    badges: [{ type: String }],
    notificationPrefs: {
      inApp: { type: Boolean, default: true },
      nearbyAlerts: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

const departmentSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String, required: true },
  contactPhone: { type: String, required: true },
  contactEmail: { type: String, required: true },
  website: { type: String, default: "https://bbmp.gov.in" },
  categoriesHandled: [{ type: String }],
});

const localitySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  city: { type: String, default: "Bengaluru" },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  waterloggingRisk: { type: String, enum: ["Low", "Moderate", "High"], default: "Low" },
});

const complaintSchema = new mongoose.Schema(
  {
    complaintCode: { type: String, required: true, unique: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    anonymous: { type: Boolean, default: false },
    title: { type: String, required: true, trim: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    voiceTranscript: { type: String, default: "" },
    locality: { type: String, required: true },
    landmark: { type: String, default: "" },
    location: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
    beforePhotos: [{ type: String }],
    afterPhotos: [{ type: String }],
    status: {
      type: String,
      enum: [
        "Submitted",
        "Under Review",
        "Assigned to Department",
        "Work in Progress",
        "Resolved",
        "Community Verified",
      ],
      default: "Submitted",
    },
    priority: { type: String, enum: ["Low", "Medium", "High", "Critical"], default: "Medium" },
    departmentId: { type: mongoose.Schema.Types.ObjectId, ref: "Department", default: null },
    assignedWorkerId: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    officerRemarks: { type: String, default: "" },
    dueAt: { type: Date, default: () => new Date(Date.now() + 72 * 3600 * 1000) },
    resolvedAt: { type: Date, default: null },
    escalated: { type: Boolean, default: false },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    workerUpdateApproval: {
      status: {
        type: String,
        enum: ["None", "Pending", "Approved", "Disagreed"],
        default: "None",
      },
      requestedStatus: { type: String, default: "" },
      officerRemarks: { type: String, default: "" },
      afterPhotos: [{ type: String }],
      submittedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
      submittedAt: { type: Date, default: null },
      adminRemarks: { type: String, default: "" },
      decidedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
      decidedAt: { type: Date, default: null },
    },
    verifications: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        status: { type: String, enum: ["Verified", "Disputed"] },
        remarks: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    history: [
      {
        status: String,
        changedBy: String,
        note: String,
        timestamp: { type: Date, default: Date.now },
      },
    ],
  },
  { timestamps: true }
);

const postSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    locality: { type: String, required: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    comments: [
      {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
        authorName: String,
        text: String,
        createdAt: { type: Date, default: Date.now },
      },
    ],
    flagged: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    type: { type: String, default: "status" },
    message: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    location: { type: String, required: true },
    department: { type: String, required: true },
    description: { type: String, required: true },
    status: { type: String, enum: ["Planned", "Ongoing", "Completed"], default: "Ongoing" },
    expectedCompletion: { type: String, required: true },
  },
  { timestamps: true }
);

const announcementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
    locality: { type: String, default: "All Localities" },
  },
  { timestamps: true }
);

const qrLocationSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    label: { type: String, required: true },
    locality: { type: String, required: true },
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    qrDataUrl: { type: String, required: true },
  },
  { timestamps: true }
);

export const User = mongoose.model("User", userSchema);
export const Department = mongoose.model("Department", departmentSchema);
export const Locality = mongoose.model("Locality", localitySchema);
export const Complaint = mongoose.model("Complaint", complaintSchema);
export const Post = mongoose.model("Post", postSchema);
export const Notification = mongoose.model("Notification", notificationSchema);
export const Project = mongoose.model("Project", projectSchema);
export const Announcement = mongoose.model("Announcement", announcementSchema);
export const QrLocation = mongoose.model("QrLocation", qrLocationSchema);
