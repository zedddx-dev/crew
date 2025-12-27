import { Worker } from "bullmq";
import redis from "../db/redis.js";
import { Job } from "../models/Job.js";
import { getWebsiteContent } from "../utils/scraper.js";

import dotenv from "dotenv";
import { llmSummarize } from "../utils/llm.js";

dotenv.config();

const processJob = async (job) => {
  const { jobId, content, contentType, contentHash } = job.data;
  const startTime = Date.now();

  try {
    const cachedSummary = await redis.get(`hash:${contentHash}`);

    if (cachedSummary) {
      await Job.findByIdAndUpdate(jobId, {
        status: "completed",
        summary: cachedSummary,
        isCached: true,
        processingTimeMs: 0,
      });
      return;
    }

    const text =
      contentType === "url" ? await getWebsiteContent(content) : content;
    const summary = await llmSummarize(text);

    await Job.findByIdAndUpdate(jobId, {
      status: "completed",
      summary,
      processingTimeMs: Date.now() - startTime,
      isCached: false,
    });

    await redis.set(`hash:${contentHash}`, summary, "EX", 86400);
  } catch (error) {
    await Job.findByIdAndUpdate(jobId, {
      status: "failed",
      error: error.message,
    });
    throw error;
  }
};

export const initWorker = () => {
  const worker = new Worker(process.env.QUEUE_NAME, processJob, {
    connection: redis,
  });

  worker.on("completed", (job) => console.log(`Job ${job.id} completed`));
  worker.on("failed", (job, err) =>
    console.error(`Job ${job.id} failed: ${err.message}`)
  );

  console.log("Worker initialized and listening for jobs...");
  return worker;
};
