import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import {
  Announcement,
  Complaint,
  Department,
  Locality,
  Post,
  Project,
  User,
} from "./models/index.js";

dotenv.config();

export async function runSeed() {
  if ((await User.countDocuments()) > 0) return;

  const departments = await Department.insertMany([
    {
      name: "Road & Infrastructure Dept",
      description: "Maintains arterial roads, potholes, and resurfacing.",
      contactPhone: "080-22975500",
      contactEmail: "roads@nagarloop.demo",
      categoriesHandled: ["Potholes and damaged roads"],
    },
    {
      name: "Waste Management Dept",
      description: "Solid waste collection, black-spot clearance, and street sweeping.",
      contactPhone: "080-22975510",
      contactEmail: "waste@nagarloop.demo",
      categoriesHandled: ["Garbage accumulation and black spots"],
    },
    {
      name: "Electrical & Streetlights Dept",
      description: "Streetlight maintenance, LED retrofits, and hanging wire safety.",
      contactPhone: "1912",
      contactEmail: "electrical@nagarloop.demo",
      categoriesHandled: ["Streetlight failures", "Power outages and hanging wires"],
    },
    {
      name: "Water Supply & Sewerage Board",
      description: "Drinking water pipelines, leakages, and stormwater/sewage drains.",
      contactPhone: "1916",
      contactEmail: "water@nagarloop.demo",
      categoriesHandled: ["Water supply and leakage", "Sewage and drainage overflow"],
    },
    {
      name: "Forest & Parks Dept",
      description: "Tree pruning, fallen branch clearance, and neighbourhood parks.",
      contactPhone: "080-22975530",
      contactEmail: "parks@nagarloop.demo",
      categoriesHandled: ["Fallen trees and branches"],
    },
    {
      name: "Traffic & Enforcement Dept",
      description: "Traffic signals, footpath encroachment, and junction safety.",
      contactPhone: "080-22868550",
      contactEmail: "traffic@nagarloop.demo",
      categoriesHandled: ["Footpath encroachment", "Traffic signals and congestion"],
    },
  ]);

  await Locality.insertMany([
    { name: "Indiranagar", lat: 12.9784, lng: 77.6408, waterloggingRisk: "Low" },
    { name: "Koramangala", lat: 12.9352, lng: 77.6245, waterloggingRisk: "High" },
    { name: "Jayanagar", lat: 12.925, lng: 77.5938, waterloggingRisk: "Low" },
    { name: "Whitefield", lat: 12.9698, lng: 77.7499, waterloggingRisk: "Moderate" },
    { name: "HSR Layout", lat: 12.9121, lng: 77.6446, waterloggingRisk: "High" },
    { name: "Malleshwaram", lat: 13.0031, lng: 77.5643, waterloggingRisk: "Low" },
  ]);

  const adminPass = await bcrypt.hash("admin123", 10);
  const workerPass = await bcrypt.hash("worker123", 10);
  const citizenPass = await bcrypt.hash("citizen123", 10);

  const [admin, worker1, worker2, citizen1, citizen2] = await User.insertMany([
    { name: "NagarLoop Admin", email: "admin@nagarloop.in", phone: "9845000001", passwordHash: adminPass, role: "admin" },
    { name: "Ramesh Kumar (Field Officer)", email: "worker@nagarloop.in", phone: "9845000002", passwordHash: workerPass, role: "worker", departmentId: departments[1]._id },
    { name: "Lakshmi Devi (Field Officer)", email: "lakshmi@nagarloop.in", phone: "9845000003", passwordHash: workerPass, role: "worker", departmentId: departments[0]._id },
    { name: "Aarav Sharma", email: "citizen@nagarloop.in", phone: "9845000004", passwordHash: citizenPass, role: "citizen", locality: "Indiranagar", points: 65, badges: ["First Report", "Active Citizen"] },
    { name: "Priya Nair", email: "priya@nagarloop.in", phone: "9845000005", passwordHash: citizenPass, role: "citizen", locality: "Koramangala", points: 40, badges: ["First Report", "Issue Verifier"] },
  ]);

  await Complaint.insertMany([
    {
      complaintCode: "NL-2026-0001",
      userId: citizen1._id,
      title: "Deep pothole near 100ft Road signal",
      category: "Potholes and damaged roads",
      description: "Large pothole causing two-wheeler skids near CMH Road junction.",
      locality: "Indiranagar",
      landmark: "CMH Road Metro",
      location: { lat: 12.9784, lng: 77.6408 },
      status: "Work in Progress",
      priority: "High",
      departmentId: departments[0]._id,
      assignedWorkerId: worker2._id,
      upvotes: [citizen1._id, citizen2._id],
      history: [{ status: "Submitted", changedBy: citizen1.name, note: "Initial report" }],
    },
    {
      complaintCode: "NL-2026-0002",
      userId: citizen2._id,
      title: "Garbage black spot near 80ft Road",
      category: "Garbage accumulation and black spots",
      description: "Uncollected waste bags piling up beside the corner transformer.",
      locality: "Koramangala",
      landmark: "Sony World Signal",
      location: { lat: 12.9352, lng: 77.6245 },
      status: "Assigned to Department",
      priority: "High",
      departmentId: departments[1]._id,
      assignedWorkerId: worker1._id,
      upvotes: [citizen2._id],
      history: [{ status: "Submitted", changedBy: citizen2.name, note: "Initial report" }],
    },
    {
      complaintCode: "NL-2026-0003",
      userId: citizen1._id,
      title: "Stormwater drain overflow",
      category: "Sewage and drainage overflow",
      description: "Drainage water spilling onto the footpath after evening rain.",
      locality: "HSR Layout",
      landmark: "Agara Lake",
      location: { lat: 12.9121, lng: 77.6446 },
      status: "Resolved",
      priority: "Critical",
      departmentId: departments[3]._id,
      assignedWorkerId: worker1._id,
      resolvedAt: new Date(),
      officerRemarks: "Silt cleared and drain cover replaced.",
      history: [
        { status: "Submitted", changedBy: citizen1.name, note: "Initial report" },
        { status: "Resolved", changedBy: worker1.name, note: "Silt cleared" },
      ],
    },
  ]);

  await Project.insertMany([
    {
      name: "Whitefield Main Road Smart LED Upgrade",
      location: "Whitefield",
      department: "Electrical & Streetlights Dept",
      description: "Installing 140 energy-efficient LED streetlights with automated timers.",
      status: "Ongoing",
      expectedCompletion: "2026-03-30",
    },
    {
      name: "Koramangala Stormwater Drain Desilting",
      location: "Koramangala",
      department: "Water Supply & Sewerage Board",
      description: "Pre-monsoon desilting and grate reinforcement along 80ft Road.",
      status: "Ongoing",
      expectedCompletion: "2026-04-15",
    },
  ]);

  await Announcement.insertMany([
    {
      title: "Pre-Monsoon Drain Cleaning Drive",
      body: "Citizens can report blocked stormwater drains via NagarLoop for priority clearance.",
      locality: "All Localities",
    },
    {
      title: "Dry Waste Collection Schedule Update",
      body: "Dry waste pickup in Indiranagar & Koramangala now runs every Wednesday and Saturday morning.",
      locality: "Indiranagar",
    },
  ]);

  await Post.insertMany([
    {
      userId: citizen1._id,
      locality: "Indiranagar",
      title: "Weekend Neighbourhood Clean-Up Walk",
      content: "Join us this Sunday at 7:30 AM near 100ft Road to map black spots and plant saplings.",
      upvotes: [citizen1._id, citizen2._id],
      comments: [{ userId: citizen2._id, authorName: citizen2.name, text: "Count me in!" }],
    },
  ]);

  console.log("NagarLoop database seeded successfully.");
}

if (process.argv[1]?.endsWith("seed.js")) {
  connectDB()
    .then(runSeed)
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
