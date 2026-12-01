import { PLANT } from "../../shared/plant.ts";

const dateTime = new Intl.DateTimeFormat("en-US", {
  timeZone: PLANT.timeZone,
  year: "numeric",
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

const timeOnly = new Intl.DateTimeFormat("en-US", {
  timeZone: PLANT.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
});

/** Formats a UTC ISO timestamp in plant-local time, e.g. "Nov 24, 2026, 09:30:00". */
export function formatPlantTime(iso: string): string {
  return dateTime.format(new Date(iso));
}

/** Formats a UTC ISO timestamp as a plant-local clock time, e.g. "09:30:00". */
export function formatPlantClock(iso: string): string {
  return timeOnly.format(new Date(iso));
}
