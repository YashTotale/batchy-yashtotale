import type { UseQueryResult } from "@tanstack/react-query";
import type { ReactNode } from "react";

/** Renders loading and error states for a query, and `children(data)` once it has data. */
export function QueryState<T>({
  query,
  children,
}: {
  query: UseQueryResult<T>;
  children: (data: T) => ReactNode;
}) {
  if (query.isPending) return <p className="state">Loading…</p>;
  if (query.isError) return <p className="state error">Couldn't load: {query.error.message}</p>;
  return <>{children(query.data)}</>;
}
