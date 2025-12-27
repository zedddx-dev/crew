import { Job } from "../models/Job.js";
import { generateHash } from "../utils/hash.js";
import { pushJobToQueue } from "../queues/summarizerQueue.js";

class JobController {
  async submit(req, res) {
    try {
      const { url, text } = req.body;
      const content = url || text;
      const type = url ? "url" : "text";

      if (!content?.trim()) {
        return res.status(400).json({ error: "URL or Text is required" });
      }

      if (url) {
        try {
          new URL(url);
        } catch {
          return res.status(400).json({ error: "Invalid URL format" });
        }
      }

      const contentHash = generateHash(content);
      const job = await Job.create({
        content,
        contentType: type,
        contentHash,
        status: "queued",
        isCached: false,
      });
      await pushJobToQueue(job._id, content, type, contentHash);

      return res.status(202).json({
        job_id: job._id,
        status: "queued",
      });
    } catch (error) {
      console.error("Submit Error:", error);
      return res.status(500).json({ error: "Internal server error" });
    }
  }

  async getStatus(req, res) {
    try {
      const job = await Job.findById(req.params.id);
      if (!job) return res.status(404).json({ error: "Job not found" });

      return res.status(200).json({
        job_id: job._id,
        status: job.status,
        created_at: job.createdAt,
      });
    } catch (error) {
      return res.status(500).json({ error: "Error fetching status" });
    }
  }

  async getResult(req, res) {
    try {
      const { id } = req.params;

      const job = await Job.findById(id);
      if (!job) return res.status(404).json({ error: "Job not found" });

      if (job.status !== "completed") {
        return res.status(400).json({
          error: "Result not ready",
          current_status: job.status,
        });
      }

      const responseBody = {
        job_id: job._id,
        original_url: job.contentType === "url" ? job.content : null,
        summary: job.summary,
        processing_time_ms: job.processingTimeMs || 0,
        cached: job.isCached,
      };
      return res.status(200).json(responseBody);
    } catch (error) {
      console.error("Result Error:", error);
      return res.status(500).json({ error: "Error fetching result" });
    }
  }
}

export default new JobController();
