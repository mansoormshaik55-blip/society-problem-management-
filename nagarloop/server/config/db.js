import mongoose from "mongoose";

export async function connectDB() {
  const uri = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/nagarloop";
  await mongoose.connect(uri);
  console.log("MongoDB connected:", uri);
}
