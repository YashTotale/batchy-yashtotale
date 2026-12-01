import type { Sensor } from "../../shared/types.ts";

/**
 * Converts a 4-20 mA transmitter reading to °C, linearly over the sensor's span:
 * 4 mA is `spanMinC` and 20 mA is `spanMaxC`.
 */
export function maToCelsius(rawMa: number, sensor: Pick<Sensor, "spanMinC" | "spanMaxC">): number {
  const fraction = (rawMa - 4) / 16;
  const celsius = sensor.spanMinC + fraction * (sensor.spanMaxC - sensor.spanMinC);
  return Math.round(celsius * 100) / 100;
}
