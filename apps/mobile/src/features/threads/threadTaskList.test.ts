import { describe, expect, it } from "vite-plus/test";

import { findThreadTaskList, summarizeThreadTaskList, type ThreadTaskList } from "./threadTaskList";

type Projection = Parameters<typeof findThreadTaskList>[0];

function taskList(
  id: string,
  runId: string | null,
  steps: ReadonlyArray<readonly [string, "pending" | "running" | "completed"]>,
  status: ThreadTaskList["status"] = "active",
): ThreadTaskList {
  return {
    id,
    threadId: "thread-1",
    runId,
    nodeId: `node-${id}`,
    status,
    kind: "todo_list",
    steps: steps.map(([text, stepStatus], index) => ({
      id: `${id}-${index}`,
      text,
      status: stepStatus,
    })),
  } as unknown as ThreadTaskList;
}

function projection(
  runs: ReadonlyArray<readonly [string, number]>,
  plans: ReadonlyArray<unknown>,
): Projection {
  return {
    runs: runs.map(([id, ordinal]) => ({ id, ordinal })),
    plans,
  } as unknown as Projection;
}

describe("findThreadTaskList", () => {
  it("returns null without a projection or a task list", () => {
    expect(findThreadTaskList(null)).toBeNull();
    expect(findThreadTaskList(projection([["run-1", 1]], []))).toBeNull();
  });

  it("picks the newest run's list, whatever order the plans load in", () => {
    const newer = taskList("b", "run-2", [["Ship", "running"]]);
    const older = taskList("a", "run-1", [["Draft", "completed"]]);
    const found = findThreadTaskList(
      projection(
        [
          ["run-2", 2],
          ["run-1", 1],
        ],
        [newer, older],
      ),
    );
    expect(found?.id).toBe("b");
  });

  it("skips superseded lists, proposed plans and empty lists", () => {
    const superseded = taskList("old", "run-1", [["Old", "pending"]], "superseded");
    const empty = taskList("empty", "run-1", []);
    const proposed = { kind: "proposed_plan", runId: "run-1", status: "active" };
    expect(
      findThreadTaskList(projection([["run-1", 1]], [superseded, proposed, empty])),
    ).toBeNull();
  });

  it("steps aside once a newer run starts without a list", () => {
    const list = taskList("a", "run-1", [["Draft", "completed"]]);
    expect(
      findThreadTaskList(
        projection(
          [
            ["run-1", 1],
            ["run-2", 2],
          ],
          [list],
        ),
      ),
    ).toBeNull();
  });
});

describe("summarizeThreadTaskList", () => {
  it("counts done steps and points at the running step", () => {
    const summary = summarizeThreadTaskList(
      taskList("a", "run-1", [
        ["Read the code", "completed"],
        ["Fix the bug", "running"],
        ["Run the tests", "pending"],
      ]),
    );
    expect(summary.done).toBe(1);
    expect(summary.total).toBe(3);
    expect(summary.current?.text).toBe("Fix the bug");
  });

  it("falls back to the next pending step, then to none when all are done", () => {
    expect(
      summarizeThreadTaskList(
        taskList("a", "run-1", [
          ["One", "completed"],
          ["Two", "pending"],
        ]),
      ).current?.text,
    ).toBe("Two");
    expect(
      summarizeThreadTaskList(taskList("a", "run-1", [["One", "completed"]])).current,
    ).toBeNull();
  });
});
