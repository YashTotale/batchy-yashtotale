import express from "express";
import type { Db } from "./db/index.ts";
import { batchesRouter } from "./routes/batches.ts";
import { stepsRouter } from "./routes/steps.ts";

export function createApp(db: Db): express.Express {
  const app = express();
  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ ok: true });
  });
  app.use("/api/batches", batchesRouter(db));
  app.use("/api/steps", stepsRouter(db));

  return app;
}
