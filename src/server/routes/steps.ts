import { Router } from "express";
import type { Db } from "../db/index.ts";
import { getReadings, getSensor, getStep } from "../db/queries.ts";
import { maToCelsius } from "../sensors/convert.ts";
import { isSignalOutOfRange, SIGNAL_MAX_MA, type Excursion, type Reading, type StepDetail } from "../../shared/types.ts";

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
      const signal = isSignalOutOfRange(reading.raw_ma);
      const value = signal ? reading.raw_ma : maToCelsius(reading.raw_ma, sensor);
      if (!signal && value >= step.specMinC && value <= step.specMaxC) {
        current = undefined;
        continue;
      }

      const kind = signal ? "signal" : "temperature";
      const direction = value > (signal ? SIGNAL_MAX_MA : step.specMaxC) ? "high" : "low";
      // Allow one missing sample at the nominal 30-second cadence.
      if (!current || current.kind !== kind || current.direction !== direction ||
          Date.parse(reading.ts) - Date.parse(current.endedAt) > 60_000) {
        const period = { startedAt: reading.ts, endedAt: reading.ts, durationSeconds: 0, direction } as const;
        current = signal ? { ...period, kind: "signal", peakMa: value } : { ...period, kind: "temperature", peakCelsius: value };
        excursions.push(current);
      } else {
        current.endedAt = reading.ts;
        current.durationSeconds = (Date.parse(reading.ts) - Date.parse(current.startedAt)) / 1000;
        const extreme = direction === "high" ? Math.max : Math.min;
        if (current.kind === "signal") current.peakMa = extreme(current.peakMa, value);
        else current.peakCelsius = extreme(current.peakCelsius, value);
      }
    }
    res.json(excursions);
  });

  return router;
}
