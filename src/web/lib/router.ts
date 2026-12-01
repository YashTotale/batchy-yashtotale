import { useEffect, useState } from "react";

export type Route =
  | { page: "batches" }
  | { page: "batch"; batchId: string }
  | { page: "step"; stepId: number }
  | { page: "not-found" };

/** Tiny hash router: #/ , #/batches/:id , #/steps/:id */
export function parseRoute(hash: string): Route {
  const path = hash.replace(/^#/, "") || "/";
  if (path === "/") return { page: "batches" };
  const batch = path.match(/^\/batches\/([^/]+)$/);
  if (batch) return { page: "batch", batchId: decodeURIComponent(batch[1]!) };
  const step = path.match(/^\/steps\/(\d+)$/);
  if (step) return { page: "step", stepId: Number(step[1]) };
  return { page: "not-found" };
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseRoute(window.location.hash));
    window.addEventListener("hashchange", onChange);
    return () => window.removeEventListener("hashchange", onChange);
  }, []);
  return route;
}

export const links = {
  batches: () => "#/",
  batch: (id: string) => `#/batches/${encodeURIComponent(id)}`,
  step: (id: number) => `#/steps/${id}`,
};
