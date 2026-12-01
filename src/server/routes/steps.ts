import { Router } from "express";
import type { Db } from "../db/index.ts";
import { getReadings, getSensor, getStep } from "../db/queries.ts";
import { maToCelsius } from "../sensors/convert.ts";
import type { Excursion, Reading, StepDetail } from "../../shared/types.ts";

export function stepsRouter(db: Db): Router {
  const router = Router();

  router.get("/:id", (req, res) => {
    const step = getStep(db, Number(req.params.id));
    const sensor = step && getSensor(db, step.sensorId);
    if (!step || !sensor) {
      res.status(404).json({ error: "Step not found" });
      return;
    }
    const detail: StepDetail = { ...step, sensor };
    res.json(detail);
  });

  router.get("/:id/readings", (req, res) => {
    const step = getStep(db, Number(req.params.id));
    const sensor = step && getSensor(db, step.sensorId);
    if (!step || !sensor) {
      res.status(404).json({ error: "Step not found" });
      return;
    }
    const to = step.endedAt ?? new Date().toISOString();
    const readings: Reading[] = getReadings(db, sensor.id, step.startedAt, to).map((r) => ({
      ts: r.ts,
      rawMa: r.raw_ma,
      celsius: maToCelsius(r.raw_ma, sensor),
    }));
    res.json(readings);
  });

  router.get("/:id/excursions", (req, res) => {
    const step = getStep(db, Number(req.params.id));
    if (!step) {
      res.status(404).json({ error: "Step not found" });
      return;
    }
    // TODO(BAT-142): summarize the step's temperature excursions for QA.
    const excursions: Excursion[] = [];
    res.json(excursions);
  });

  return router;
}
