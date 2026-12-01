import type { BatchStatus } from "../../shared/types.ts";

const LABELS: Record<BatchStatus, string> = {
  in_progress: "In progress",
  awaiting_qa: "Awaiting QA",
  released: "Released",
};

export function StatusBadge({ status }: { status: BatchStatus }) {
  return <span className={`badge badge-${status}`}>{LABELS[status]}</span>;
}
