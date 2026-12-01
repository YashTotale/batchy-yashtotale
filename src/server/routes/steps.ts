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
    const sensor = step && getSensor(db, step.sensorId);
    if (!step || !sensor) {
      res.status(404).json({ error: "Step not found" });
      return;
    }
    const excursions: Excursion[] = [];
    let current: Excursion | undefined;
    const to = step.endedAt ?? new Date().toISOString();
    for (const reading of getReadings(db, sensor.id, step.startedAt, to)) {
      if (reading.raw_ma < 4 || reading.raw_ma > 20) {
        current = undefined;
        continue;
      }
      const celsius = maToCelsius(reading.raw_ma, sensor);
      if (celsius >= step.specMinC && celsius <= step.specMaxC) {
        current = undefined;
        continue;
      }

      const direction = celsius > step.specMaxC ? "high" : "low";
      // Allow one missing sample at the nominal 30-second cadence.
      if (!current || current.direction !== direction || Date.parse(reading.ts) - Date.parse(current.endedAt) > 60_000) {
        current = { startedAt: reading.ts, endedAt: reading.ts, durationSeconds: 0, direction, peakCelsius: celsius };
        excursions.push(current);
      } else {
        current.endedAt = reading.ts;
        current.durationSeconds = (Date.parse(reading.ts) - Date.parse(current.startedAt)) / 1000;
        current.peakCelsius = direction === "high" ? Math.max(current.peakCelsius, celsius) : Math.min(current.peakCelsius, celsius);
      }
    }
    res.json(excursions);
  });

  return router;
}
