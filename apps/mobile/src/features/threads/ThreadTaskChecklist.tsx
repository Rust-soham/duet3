import type { OrchestrationV2PlanStep, ScopedThreadRef } from "@t3tools/contracts";
import { useGT } from "gt-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { SymbolView } from "../../components/ui/AppSymbol";
import { AppText as Text } from "../../components/ui/AppText";
import { cn } from "../../lib/cn";
import { useQuietThreadStructure } from "../../state/use-thread-detail";
import { findThreadTaskList, summarizeThreadTaskList } from "./threadTaskList";

const STEP_ICON = {
  completed: { name: "checkmark.circle.fill", tint: "accent-icon-muted" },
  running: { name: "circle.inset.filled", tint: "accent-primary" },
  pending: { name: "circle", tint: "accent-icon-subtle" },
} as const satisfies Record<OrchestrationV2PlanStep["status"], { name: string; tint: string }>;

/**
 * The agent's task list for its latest run, as a checklist above the composer.
 * Collapsed it shows the step in progress and the count; a tap opens every step.
 */
export function ThreadTaskChecklist(props: { readonly threadRef: ScopedThreadRef | null }) {
  const gt = useGT();
  const structure = useQuietThreadStructure(props.threadRef);
  const [expanded, setExpanded] = useState(false);
  const list = findThreadTaskList(structure?.projection);
  if (list === null) return null;
  const { steps, done, total, current } = summarizeThreadTaskList(list);
  const allDone = current === null;
  const currentText =
    current?.text ?? gt({ context: "every step of the agent's task list is done" })`All done`;

  return (
    <View className="overflow-hidden rounded-3xl border border-border-subtle bg-card-alt">
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        accessibilityLabel={
          expanded
            ? gt`Hide tasks, ${{ done }} of ${{ total }} done`
            : gt`Show tasks, ${{ done }} of ${{ total }} done. Now: ${{ currentText }}`
        }
        onPress={() => setExpanded((value) => !value)}
        className="min-h-11 flex-row items-center gap-2.5 px-4 py-2.5"
      >
        <SymbolView
          name={allDone ? STEP_ICON.completed.name : STEP_ICON.running.name}
          size={16}
          tintColorClassName={allDone ? STEP_ICON.completed.tint : STEP_ICON.running.tint}
        />
        <Text
          numberOfLines={1}
          className={cn(
            "min-w-0 flex-1 font-sans text-sm",
            allDone ? "text-foreground-secondary" : "text-foreground",
          )}
        >
          {expanded ? gt({ context: "heading of the agent's task list" })`Tasks` : currentText}
        </Text>
        <Text
          className="shrink-0 font-sans text-xs text-foreground-secondary"
          style={{ fontVariant: ["tabular-nums"] }}
        >
          {done}/{total}
        </Text>
        <SymbolView
          name={expanded ? "chevron.down" : "chevron.up"}
          size={12}
          tintColorClassName="accent-icon-subtle"
        />
      </Pressable>
      {expanded ? (
        <View className="gap-2 px-4 pb-3">
          {steps.map((step) => (
            <View key={step.id} className="flex-row items-start gap-2.5">
              <View className="pt-0.5">
                <SymbolView
                  name={STEP_ICON[step.status].name}
                  size={16}
                  tintColorClassName={STEP_ICON[step.status].tint}
                />
              </View>
              <Text
                className={cn(
                  "min-w-0 flex-1 font-sans text-sm",
                  step.status === "completed"
                    ? "text-foreground-muted"
                    : step.status === "running"
                      ? "font-t3-medium text-foreground"
                      : "text-foreground-secondary",
                )}
              >
                {step.text}
              </Text>
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}
