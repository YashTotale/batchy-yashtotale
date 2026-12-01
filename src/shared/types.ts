// Types shared by the API and the web app. All timestamps are ISO 8601 strings in UTC.

export type BatchStatus = "in_progress" | "awaiting_qa" | "released";

export interface Batch {
  id: string;
  product: string;
  status: BatchStatus;
  startedAt: string;
  endedAt: string | null;
}

export interface Sensor {
  id: string;
  name: string;
  /** Temperature at 4 mA. */
  spanMinC: number;
  /** Temperature at 20 mA. */
  spanMaxC: number;
}

export interface Step {
  id: number;
  batchId: string;
  seq: number;
  name: string;
  sensorId: string;
  specMinC: number;
  specMaxC: number;
  startedAt: string;
  endedAt: string | null;
}

export interface BatchDetail extends Batch {
  steps: Step[];
}

export interface StepDetail extends Step {
  sensor: Sensor;
}

export interface Reading {
  ts: string;
  rawMa: number;
  celsius: number;
}

export const SIGNAL_MIN_MA = 4;
export const SIGNAL_MAX_MA = 20;

export function isSignalOutOfRange(rawMa: number): boolean {
  return rawMa < SIGNAL_MIN_MA || rawMa > SIGNAL_MAX_MA;
}

export type Excursion = {
  startedAt: string;
  endedAt: string;
  durationSeconds: number;
  direction: "high" | "low";
} & (
  | { kind: "temperature"; peakCelsius: number }
  | { kind: "signal"; peakMa: number }
);
