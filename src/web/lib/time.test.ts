import { formatPlantClock, formatPlantTime } from "./time.ts";

describe("plant time formatting", () => {
  it("shows UTC timestamps in plant-local time (America/Chicago)", () => {
    expect(formatPlantClock("2026-11-24T15:30:00.000Z")).toBe("09:30:00");
  });

  it("includes the date", () => {
    expect(formatPlantTime("2026-11-24T15:30:00.000Z")).toBe("Nov 24, 2026, 09:30:00");
  });
});
