import type { Db } from "./index.ts";
import type { Batch, BatchStatus, Sensor, Step } from "../../shared/types.ts";

interface BatchRow {
  id: string;
  product: string;
  status: string;
  started_at: string;
  ended_at: string | null;
}

interface StepRow {
  id: number;
  batch_id: string;
  seq: number;
  name: string;
  sensor_id: string;
  spec_min_c: number;
  spec_max_c: number;
  started_at: string;
  ended_at: string | null;
}

interface SensorRow {
  id: string;
  name: string;
  span_min_c: number;
  span_max_c: number;
}

export interface ReadingRow {
  id: number;
  sensor_id: string;
  ts: string;
  raw_ma: number;
}

const toBatch = (r: BatchRow): Batch => ({
  id: r.id,
  product: r.product,
  status: r.status as BatchStatus,
  startedAt: r.started_at,
  endedAt: r.ended_at,
});

const toStep = (r: StepRow): Step => ({
  id: r.id,
  batchId: r.batch_id,
  seq: r.seq,
  name: r.name,
  sensorId: r.sensor_id,
  specMinC: r.spec_min_c,
  specMaxC: r.spec_max_c,
  startedAt: r.started_at,
  endedAt: r.ended_at,
});

const toSensor = (r: SensorRow): Sensor => ({
  id: r.id,
  name: r.name,
  spanMinC: r.span_min_c,
  spanMaxC: r.span_max_c,
});

export function listBatches(db: Db): Batch[] {
  const rows = db.prepare("SELECT * FROM batches ORDER BY started_at DESC").all() as unknown as BatchRow[];
  return rows.map(toBatch);
}

export function getBatch(db: Db, id: string): Batch | undefined {
  const row = db.prepare("SELECT * FROM batches WHERE id = ?").get(id) as BatchRow | undefined;
  return row && toBatch(row);
}

export function listSteps(db: Db, batchId: string): Step[] {
  const rows = db
    .prepare("SELECT * FROM steps WHERE batch_id = ? ORDER BY seq")
    .all(batchId) as unknown as StepRow[];
  return rows.map(toStep);
}

export function listAllSteps(db: Db): Step[] {
  const rows = db.prepare("SELECT * FROM steps ORDER BY id").all() as unknown as StepRow[];
  return rows.map(toStep);
}

export function getStep(db: Db, id: number): Step | undefined {
  const row = db.prepare("SELECT * FROM steps WHERE id = ?").get(id) as StepRow | undefined;
  return row && toStep(row);
}

export function getSensor(db: Db, id: string): Sensor | undefined {
  const row = db.prepare("SELECT * FROM sensors WHERE id = ?").get(id) as SensorRow | undefined;
  return row && toSensor(row);
}

/** Raw readings for a sensor between two timestamps, inclusive. */
export function getReadings(db: Db, sensorId: string, from: string, to: string): ReadingRow[] {
  return db
    .prepare("SELECT * FROM readings WHERE sensor_id = ? AND ts >= ? AND ts <= ? ORDER BY ts, id")
    .all(sensorId, from, to) as unknown as ReadingRow[];
}
