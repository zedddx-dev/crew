import express from "express";
import JobController from "../controllers/jobController.js";

const router = express.Router();

router.post("/submit", JobController.submit);

router.get("/status/:id", JobController.getStatus);

router.get("/result/:id", JobController.getResult);

export default router;
