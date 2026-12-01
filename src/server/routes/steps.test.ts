import type { BatchDetail, Excursion, Reading, StepDetail } from "../../shared/types.ts";
import { startTestServer, type TestServer } from "../test-helpers.ts";

let api: TestServer;
beforeAll(async () => {
  api = await startTestServer();
});
afterAll(() => api.close());

describe("GET /api/batches/:id", () => {
  it("returns the batch with its steps in order", async () => {
    const { status, body } = await api.get<BatchDetail>("/api/batches/RF-2611-A");
    expect(status).toBe(200);
    expect(body.steps.map((s) => s.name)).toEqual(["Cook", "Cold hold"]);
  });

  it("404s for an unknown batch", async () => {
    const { status } = await api.get("/api/batches/NOPE");
    expect(status).toBe(404);
  });
});

describe("GET /api/steps/:id", () => {
  it("includes the step's sensor", async () => {
    const batch = await api.get<BatchDetail>("/api/batches/RF-2611-A");
    const coldHold = batch.body.steps.find((s) => s.name === "Cold hold")!;
    const { body } = await api.get<StepDetail>(`/api/steps/${coldHold.id}`);
    expect(body.sensor.id).toBe("S-201");
    expect(body.specMinC).toBe(2);
    expect(body.specMaxC).toBe(8);
  });
});

describe("GET /api/steps/:id/readings", () => {
  it("returns converted readings within the step window", async () => {
    const batch = await api.get<BatchDetail>("/api/batches/RF-2610-C");
    const cook = batch.body.steps.find((s) => s.name === "Cook")!;
    const { body } = await api.get<Reading[]>(`/api/steps/${cook.id}/readings`);

    expect(body.length).toBeGreaterThan(100);
    for (const r of body) {
      expect(r.ts >= cook.startedAt && r.ts <= cook.endedAt!).toBe(true);
      expect(r.celsius).toBeGreaterThan(80);
      expect(r.celsius).toBeLessThan(92);
    }
  });
});

describe("GET /api/steps/:id/excursions", () => {
  it("summarizes the cold hold in observation order, including raw signal excursions", async () => {
    const batch = await api.get<BatchDetail>("/api/batches/RF-2611-A");
    const step = batch.body.steps.find((s) => s.name === "Cold hold")!;
    const { body } = await api.get<Excursion[]>(`/api/steps/${step.id}/excursions`);

    expect(body.map((e) => [
      e.startedAt.slice(11, 19), e.endedAt.slice(11, 19), e.durationSeconds, e.direction, e.kind,
      e.kind === "signal" ? e.peakMa : e.peakCelsius,
    ])).toEqual([
      ["15:52:00", "15:52:00", 0, "high", "temperature", 8.6],
      ["16:05:00", "16:11:30", 390, "high", "temperature", 9.4],
      ["16:20:00", "16:21:00", 60, "low", "signal", 0],
      ["16:40:00", "16:40:00", 0, "high", "signal", 21.5],
      ["16:45:00", "16:47:30", 150, "low", "temperature", 1.4],
      ["17:00:00", "17:00:00", 0, "high", "temperature", 8.3],
    ]);
  });
});
