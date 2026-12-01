import { Router } from "express";
import type { Db } from "../db/index.ts";
import { getBatch, listBatches, listSteps } from "../db/queries.ts";
import type { BatchDetail } from "../../shared/types.ts";

export function batchesRouter(db: Db): Router {
  const router = Router();

  router.get("/", (_req, res) => {
    res.json(listBatches(db));
  });

  router.get("/:id", (req, res) => {
    const batch = getBatch(db, req.params.id);
    if (!batch) {
      res.status(404).json({ error: "Batch not found" });
      return;
    }
    const detail: BatchDetail = { ...batch, steps: listSteps(db, batch.id) };
    res.json(detail);
  });

  return router;
}
