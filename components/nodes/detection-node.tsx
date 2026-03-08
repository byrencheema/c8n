"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { DetectionNode as DetectionNodeType } from "@/types/workflow";

export default function DetectionNode({ data }: NodeProps<DetectionNodeType>) {
  const prompt = data.prompt
    ? data.prompt.length > 40 ? data.prompt.slice(0, 40) + "\u2026" : data.prompt
    : "No prompt";
  const model = data.model.split("/").pop() ?? data.model;

  return (
    <div className="node-card min-w-[180px] max-w-[220px] rounded-xl border border-zinc-700/50 bg-zinc-900 shadow-lg shadow-black/20">
      <div className="h-0.5 rounded-t-xl bg-purple-500" />
      <Handle
        type="target"
        position={Position.Top}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-purple-400"
      />
      <div className="flex flex-col gap-1.5 px-3.5 py-3">
        <div className="text-xs font-medium text-zinc-200">Detection</div>
        <div className="text-[11px] text-zinc-400 italic">&ldquo;{prompt}&rdquo;</div>
        <div className="flex gap-1">
          <span className="rounded bg-purple-500/15 px-1.5 py-0.5 font-mono text-[9px] text-purple-300">{model}</span>
          <span className="rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[9px] text-zinc-500">{data.mode}</span>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-purple-400"
      />
    </div>
  );
}
