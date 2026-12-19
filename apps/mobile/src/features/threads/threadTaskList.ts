import type { ThreadStructure } from "@t3tools/client-runtime/state/models";
import type { OrchestrationV2PlanArtifact, OrchestrationV2PlanStep } from "@t3tools/contracts";

export type ThreadTaskList = Extract<OrchestrationV2PlanArtifact, { readonly kind: "todo_list" }>;

export interface ThreadTaskListSummary {
  readonly steps: ReadonlyArray<OrchestrationV2PlanStep>;
  readonly done: number;
  readonly total: number;
  /** The step in progress, else the next one to start; null once every step is done. */
  readonly current: OrchestrationV2PlanStep | null;
}

/**
 * The agent's task list for the thread's latest run, if it kept one.
 * Snapshots do not load plans in run order, so the run ordinal decides which list is newest,
 * and a list from an earlier run steps aside once a newer run starts without one.
 */
export function findThreadTaskList(
  projection: Pick<ThreadStructure, "plans" | "runs"> | null | undefined,
): ThreadTaskList | null {
  if (!projection) return null;
  const runOrdinals = new Map(projection.runs.map((run) => [run.id, run.ordinal] as const));
  let latestRunOrdinal = -1;
  for (const run of projection.runs) latestRunOrdinal = Math.max(latestRunOrdinal, run.ordinal);
  let latest: ThreadTaskList | null = null;
  let latestOrdinal = -1;
  for (const plan of projection.plans) {
    if (plan.kind !== "todo_list" || plan.status === "superseded") continue;
    const ordinal = plan.runId === null ? -1 : (runOrdinals.get(plan.runId) ?? -1);
    if (latest === null || ordinal >= latestOrdinal) {
      latest = plan;
      latestOrdinal = ordinal;
    }
  }
  if (latest === null || latest.steps.length === 0) return null;
  if (latestRunOrdinal !== -1 && latestOrdinal !== latestRunOrdinal) return null;
  return latest;
}

export function summarizeThreadTaskList(list: ThreadTaskList): ThreadTaskListSummary {
  const done = list.steps.filter((step) => step.status === "completed").length;
  const current =
    list.steps.find((step) => step.status === "running") ??
    list.steps.find((step) => step.status === "pending") ??
    null;
  return { steps: list.steps, done, total: list.steps.length, current };
}
