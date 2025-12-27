# 🚀 Async Content Summarizer

A production-ready backend service that accepts URLs or raw text, processes them asynchronously via a background worker, and returns AI-generated summaries. Built with **Node.js**, **Express**, **MongoDB**, and **BullMQ**.

---

### The Flow:

1. **Submit**: Client sends content. API creates a DB record and a queue job.
2. **Process**: A dedicated Worker picks up the job, scrapes the web (if needed), and calls the LLM.
3. **Cache**: Results are persisted in MongoDB and cached in Redis for lightning-fast retrieval.
4. **Retrieve**: Client polls for status and fetches the final summary once completed.

---

## 🛠️ Tech Stack

- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose) for persistent storage.
- **Queue/Broker**: BullMQ + Redis for background job management.
- **Cache**: Redis (ioredis) for content deduplication.
- **Scraper**: Cheerio + Axios for clean text extraction.

---

## ⚙️ Setup Instructions

### 1. Prerequisites

- Node.js installed (v20+)
- MongoDB (Local or Atlas)
- Redis server

### 2. Environment Variables

Create a `.env` file in the root directory similiar to .env.example:

### 3. Installation

npm install

### 4. Run

npm run dev
