import "dotenv/config"; // must be the first import — loads .env before any other module (e.g. mailer.ts) reads process.env

import express from "express";
import cors from "cors";
import { connectDB } from "./config/db";
import leadsRouter from "./routes/leads";
import mailRouter from "./routes/mail";
import templatesRouter from "./routes/templates";

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "*" }));
app.use(express.json());

app.use("/api/leads", leadsRouter);
app.use("/api/mail", mailRouter);
app.use("/api/templates", templatesRouter);

app.get("/api/health", (_req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 5001;

connectDB()
  .then(() => {
    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error("Failed to connect to MongoDB:", err);
    process.exit(1);
  });
