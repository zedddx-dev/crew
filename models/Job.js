import mongoose from "mongoose";

const JobSchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ["queued", "processing", "completed", "failed"],
      default: "queued",
    },
    contentType: { type: String, enum: ["url", "text"], required: true },
    content: { type: String, required: true },
    contentHash: { type: String, required: true },
    isCached: { type: Boolean, default: false },
    summary: { type: String },
    error: { type: String },
    processingTimeMs: { type: Number },
  },
  { timestamps: true }
);

export const Job = mongoose.model("Job", JobSchema);
