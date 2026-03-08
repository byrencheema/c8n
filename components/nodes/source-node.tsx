"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { SourceNode as SourceNodeType } from "@/types/workflow";

export default function SourceNode({ data }: NodeProps<SourceNodeType>) {
  const isCamera = data.sourceType === "camera";

  return (
    <div className="node-card min-w-[160px] rounded-xl border border-zinc-700/50 bg-zinc-900 shadow-lg shadow-black/20">
      <div className="h-0.5 rounded-t-xl bg-blue-500" />
      <div className="flex items-center gap-2.5 px-3.5 py-3">
        <span className="text-blue-400">
          {isCamera ? "\u25CE" : "\u25B6"}
        </span>
        <div>
          <div className="text-xs font-medium text-zinc-200">
            {isCamera ? (data.cameraFacing === "user" ? "Front Camera" : "Rear Camera") : "Video File"}
          </div>
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-2.5 !w-2.5 !rounded-full !border-2 !border-zinc-900 !bg-blue-400"
      />
    </div>
  );
}
