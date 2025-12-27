import express from "express";
import dotenv from "dotenv";
import morgan from "morgan";
import mongoose, { connectMongo } from "./db/mongo.js";
import redis from "./db/redis.js";
import { initWorker } from "./workers/summarizerWorker.js";

import jobRouter from "./routes/jobRoutes.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3100;

const connectDatabases = async () => {
  try {
    await connectMongo();
    await redis.ping();
  } catch (error) {
    console.error("MongoDB connection error:", error.message);
    process.exit(1);
  }
};

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// For logging HTTP requests
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.status(200).json({ message: "Congrats! The API works" });
});
app.use(jobRouter);

const startServer = async () => {
  await connectDatabases();
  initWorker();
  app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
};

startServer();
