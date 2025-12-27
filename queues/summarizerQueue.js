import { Queue } from "bullmq";
import redis from "../db/redis.js";
import dotenv from "dotenv";
dotenv.config();

export const summarizerQueue = new Queue(process.env.QUEUE_NAME, {
  connection: redis,
});

export const pushJobToQueue = async (
  jobId,
  content,
  contentType,
  contentHash
) => {
  await summarizerQueue.add(
    "summarize-task",
    { jobId, content, contentType, contentHash },
    {
      attempts: 3,
      backoff: { type: "exponential", delay: 5000 },
    }
  );
  console.log("Job added to queue!");
};
