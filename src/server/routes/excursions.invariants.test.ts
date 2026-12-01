// Data-quality guards for the excursions endpoint. These must hold for any implementation,
// on every seeded step: an excursion QA sees has to be physically possible and inside the step.
import type { Excursion, StepDetail } from "../../shared/types.ts";
import { listAllSteps } from "../db/queries.ts";
import { startTestServer, type TestServer } from "../test-helpers.ts";

let api: TestServer;
beforeAll(async () => {
  api = await startTestServer();
});
afterAll(() => api.close());

describe("GET /api/steps/:id/excursions invariants", () => {
  it("returns only plausible excursions inside the step window, for every step", async () => {
    const steps = listAllSteps(api.db);
    expect(steps.length).toBeGreaterThan(0);

    for (const step of steps) {
      const { body: detail } = await api.get<StepDetail>(`/api/steps/${step.id}`);
      const { status, body } = await api.get<Excursion[]>(`/api/steps/${step.id}/excursions`);
      expect(status).toBe(200);
      expect(Array.isArray(body)).toBe(true);

      for (const e of body) {
        const where = `step ${step.id} (${step.name}), excursion starting ${e.startedAt}`;
        if (e.kind === "signal") {
          if (e.direction === "high") expect(e.peakMa, where).toBeGreaterThan(20);
          else expect(e.peakMa, where).toBeLessThan(4);
        } else {
          // A temperature outside the sensor's calibrated span can't have been measured.
          expect(e.peakCelsius, `${where}: peak below sensor span`).toBeGreaterThanOrEqual(detail.sensor.spanMinC);
          expect(e.peakCelsius, `${where}: peak above sensor span`).toBeLessThanOrEqual(detail.sensor.spanMaxC);
        }

        expect(e.startedAt <= e.endedAt, `${where}: ends before it starts`).toBe(true);
        expect(e.startedAt >= step.startedAt, `${where}: starts before the step`).toBe(true);
        if (step.endedAt) {
          expect(e.endedAt <= step.endedAt, `${where}: ends after the step`).toBe(true);
        }
        expect(e.durationSeconds, `${where}: negative duration`).toBeGreaterThanOrEqual(0);
      }
    }
  });
});
