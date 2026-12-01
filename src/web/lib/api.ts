import { useQuery } from "@tanstack/react-query";
import type { Batch, BatchDetail, Excursion, Reading, StepDetail } from "../../shared/types.ts";

async function getJson<T>(path: string): Promise<T> {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`${res.status} ${res.statusText} from ${path}`);
  return (await res.json()) as T;
}

export const useBatches = () =>
  useQuery({ queryKey: ["batches"], queryFn: () => getJson<Batch[]>("/api/batches") });

export const useBatch = (id: string) =>
  useQuery({ queryKey: ["batches", id], queryFn: () => getJson<BatchDetail>(`/api/batches/${id}`) });

export const useStep = (id: number) =>
  useQuery({ queryKey: ["steps", id], queryFn: () => getJson<StepDetail>(`/api/steps/${id}`) });

export const useStepReadings = (id: number) =>
  useQuery({
    queryKey: ["steps", id, "readings"],
    queryFn: () => getJson<Reading[]>(`/api/steps/${id}/readings`),
  });

export const useStepExcursions = (id: number) =>
  useQuery({
    queryKey: ["steps", id, "excursions"],
    queryFn: () => getJson<Excursion[]>(`/api/steps/${id}/excursions`),
  });
