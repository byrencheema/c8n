"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { ActionNode as ActionNodeType } from "@/types/workflow";

const colors: Record<string, { bar: string; text: string }> = {
  email: { bar: "bg-emerald-500", text: "text-emerald-400" },
  slack: { bar: "bg-amber-500", text: "text-amber-400" },
  webhook: { bar: "bg-cyan-500", text: "text-cyan-400" },
  log: { bar: "bg-pink-500", text: "text-pink-400" },
  alert: { bar: "bg-orange-500", text: "text-orange-400" },
};

function subtitle(data: ActionNodeType["data"]): string {
  if (data.actionType === "email") return data.to || "No recipient";
  if (data.actionType === "slack") return data.webhookUrl ? "Configured" : "No webhook";
  if (data.actionType === "log") return data.filename || "detections.jsonl";
  if (data.actionType === "alert") return "Browser notification";
  return data.url || "No URL";
}

export default function ActionNode({ data }: NodeProps<ActionNodeType>) {
  const c = colors[data.actionType] ?? colors.webhook;
  const sub = subtitle(data);

  return (
    <div className="node-card min-w-[160px] rounded-xl border border-zinc-700/50 bg-zinc-900 shadow-lg shadow-black/20">
      <div className={`h-0.5 rounded-t-xl ${c.bar}`} />
      <Handle
        type="target"
        position={Position.Top}
        className={`!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 ${c.bar.replace("bg-", "!bg-")}`}
      />
      <div className="flex flex-col gap-0.5 px-3.5 py-3">
        <div className={`text-xs font-medium ${c.text}`}>{data.label}</div>
        <div className="truncate font-mono text-[10px] text-zinc-500">{sub.length > 30 ? sub.slice(0, 30) + "\u2026" : sub}</div>
      </div>
    </div>
  );
}
