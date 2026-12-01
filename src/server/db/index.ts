import { DatabaseSync } from "node:sqlite";
import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export type Db = DatabaseSync;

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../../..");
const SEED_DIR = join(ROOT, "seed");
export const DEFAULT_DB_PATH = join(ROOT, "data", "batchy.db");

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS sensors (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    span_min_c  REAL NOT NULL,
    span_max_c  REAL NOT NULL
  );

  CREATE TABLE IF NOT EXISTS batches (
    id          TEXT PRIMARY KEY,
    product     TEXT NOT NULL,
    status      TEXT NOT NULL,
    started_at  TEXT NOT NULL,
    ended_at    TEXT
  );

  CREATE TABLE IF NOT EXISTS steps (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    batch_id    TEXT NOT NULL REFERENCES batches(id),
    seq         INTEGER NOT NULL,
    name        TEXT NOT NULL,
    sensor_id   TEXT NOT NULL REFERENCES sensors(id),
    spec_min_c  REAL NOT NULL,
    spec_max_c  REAL NOT NULL,
    started_at  TEXT NOT NULL,
    ended_at    TEXT
  );

  -- Raw readings as the gateway delivers them. One row per message received.
  CREATE TABLE IF NOT EXISTS readings (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    sensor_id   TEXT NOT NULL REFERENCES sensors(id),
    ts          TEXT NOT NULL,
    raw_ma      REAL NOT NULL
  );

  CREATE INDEX IF NOT EXISTS readings_sensor_ts ON readings (sensor_id, ts);
`;

/**
 * Opens the database, creating and seeding it if it's empty.
 * Pass ":memory:" for a throwaway database (tests do this).
 */
export function openDb(path: string = DEFAULT_DB_PATH): Db {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const isNew = path === ":memory:" || !existsSync(path);
  const db = new DatabaseSync(path);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(SCHEMA);
  if (isNew) seed(db);
  return db;
}

interface SeedStep {
  seq: number;
  name: string;
  sensorId: string;
  specMinC: number;
  specMaxC: number;
  startedAt: string;
  endedAt: string | null;
}

interface SeedBatch {
  id: string;
  product: string;
  status: string;
  startedAt: string;
  endedAt: string | null;
  steps: SeedStep[];
}

interface SeedSensor {
  id: string;
  name: string;
  spanMinC: number;
  spanMaxC: number;
}

function seed(db: Db): void {
  const sensors: SeedSensor[] = JSON.parse(readFileSync(join(SEED_DIR, "sensors.json"), "utf8"));
  const batches: SeedBatch[] = JSON.parse(readFileSync(join(SEED_DIR, "batches.json"), "utf8"));
  const readingsCsv = readFileSync(join(SEED_DIR, "readings.csv"), "utf8");

  db.exec("BEGIN");
  try {
    const insertSensor = db.prepare(
      "INSERT INTO sensors (id, name, span_min_c, span_max_c) VALUES (?, ?, ?, ?)",
    );
    for (const s of sensors) insertSensor.run(s.id, s.name, s.spanMinC, s.spanMaxC);

    const insertBatch = db.prepare(
      "INSERT INTO batches (id, product, status, started_at, ended_at) VALUES (?, ?, ?, ?, ?)",
    );
    const insertStep = db.prepare(
      `INSERT INTO steps (batch_id, seq, name, sensor_id, spec_min_c, spec_max_c, started_at, ended_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const b of batches) {
      insertBatch.run(b.id, b.product, b.status, b.startedAt, b.endedAt);
      for (const s of b.steps) {
        insertStep.run(b.id, s.seq, s.name, s.sensorId, s.specMinC, s.specMaxC, s.startedAt, s.endedAt);
      }
    }

    const insertReading = db.prepare("INSERT INTO readings (sensor_id, ts, raw_ma) VALUES (?, ?, ?)");
    for (const line of readingsCsv.trim().split("\n").slice(1)) {
      const [sensorId, ts, rawMa] = line.split(",");
      insertReading.run(sensorId!, ts!, Number(rawMa));
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }
}
