"use client";

import { useCallback, type DragEvent } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  type NodeTypes,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { useWorkflowStore, getDefaultData } from "@/lib/store";
import type { ActionType, WorkflowNode } from "@/types/workflow";
import SourceNode from "@/components/nodes/source-node";
import DetectionNode from "@/components/nodes/detection-node";
import ActionNode from "@/components/nodes/action-node";

const nodeTypes: NodeTypes = {
  source: SourceNode,
  detection: DetectionNode,
  action: ActionNode,
};

interface PaletteItem {
  type: "source" | "detection" | "action";
  actionType?: ActionType;
  label: string;
  icon: string;
  color: string;
}

const paletteItems: PaletteItem[] = [
  { type: "source", label: "Camera", icon: "cam", color: "blue" },
  { type: "source", label: "Video File", icon: "vid", color: "blue" },
  { type: "detection", label: "Detection", icon: "det", color: "purple" },
  { type: "action", actionType: "email", label: "Email", icon: "eml", color: "emerald" },
  { type: "action", actionType: "slack", label: "Slack", icon: "slk", color: "amber" },
  { type: "action", actionType: "webhook", label: "Webhook", icon: "whk", color: "sky" },
  { type: "action", actionType: "log", label: "Log to File", icon: "log", color: "pink" },
  { type: "action", actionType: "alert", label: "Browser Alert", icon: "bel", color: "orange" },
];

const colorClasses: Record<string, string> = {
  blue: "bg-blue-500/10 text-blue-400 border-blue-500/20 hover:bg-blue-500/20",
  purple: "bg-purple-500/10 text-purple-400 border-purple-500/20 hover:bg-purple-500/20",
  emerald: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/20",
  amber: "bg-amber-500/10 text-amber-400 border-amber-500/20 hover:bg-amber-500/20",
  sky: "bg-sky-500/10 text-sky-400 border-sky-500/20 hover:bg-sky-500/20",
  pink: "bg-pink-500/10 text-pink-400 border-pink-500/20 hover:bg-pink-500/20",
  orange: "bg-orange-500/10 text-orange-400 border-orange-500/20 hover:bg-orange-500/20",
};

function PaletteIcon({ icon }: { icon: string }) {
  switch (icon) {
    case "cam":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
          <circle cx="12" cy="13" r="3" />
        </svg>
      );
    case "vid":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="5" width="14" height="14" rx="2" />
          <path d="m16 10 6-3v10l-6-3" />
        </svg>
      );
    case "det":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2a8 8 0 0 0-8 8c0 3.4 2.1 6.3 5 7.5V20a2 2 0 0 0 2 2h2a2 2 0 0 0 2-2v-2.5c2.9-1.2 5-4.1 5-7.5a8 8 0 0 0-8-8z" />
          <path d="M9.5 9h.01M14.5 9h.01M9.5 13a3.5 3.5 0 0 0 5 0" />
        </svg>
      );
    case "eml":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      );
    case "slk":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="13" y="2" width="3" height="8" rx="1.5" />
          <path d="M19 8.5V10h1.5A1.5 1.5 0 1 0 19 8.5" />
          <rect x="8" y="14" width="3" height="8" rx="1.5" />
          <path d="M5 15.5V14H3.5A1.5 1.5 0 1 0 5 15.5" />
          <rect x="14" y="13" width="8" height="3" rx="1.5" />
          <path d="M15.5 19H14v1.5a1.5 1.5 0 1 0 1.5-1.5" />
          <rect x="2" y="8" width="8" height="3" rx="1.5" />
          <path d="M8.5 5H10V3.5A1.5 1.5 0 1 0 8.5 5" />
        </svg>
      );
    case "whk":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 16.98h-5.99c-1.1 0-1.95.94-2.48 1.9A4 4 0 0 1 2 17c.01-.7.2-1.4.57-2" />
          <path d="m6 17 3.13-5.78c.53-.97.1-2.18-.5-3.1a4 4 0 1 1 6.89-4.06" />
          <path d="m12 6 3.13 5.73C15.66 12.7 16.9 13 18 13a4 4 0 0 1 0 8H12" />
        </svg>
      );
    case "log":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
      );
    case "bel":
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
      );
    default:
      return null;
  }
}

let nodeCounter = 0;

export default function FlowEditor() {
  const {
    nodes,
    edges,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectedNode,
    addNode,
    removeNode,
    selectedNodeId,
  } = useWorkflowStore();

  const addNodeFromPalette = useCallback(
    (item: PaletteItem) => {
      nodeCounter++;
      const data = getDefaultData(item.type, item.actionType);
      if (item.type === "source" && item.label === "Video File") {
        (data as { sourceType: string }).sourceType = "video";
        (data as { label: string }).label = "Video File";
      }
      const node: WorkflowNode = {
        id: `${item.type}-${Date.now()}-${nodeCounter}`,
        type: item.type,
        position: { x: 250 + nodeCounter * 20, y: 100 + nodeCounter * 20 },
        data,
      } as WorkflowNode;
      addNode(node);
    },
    [addNode]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if ((e.key === "Delete" || e.key === "Backspace") && selectedNodeId) {
        const target = e.target as HTMLElement;
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT") return;
        removeNode(selectedNodeId);
      }
    },
    [selectedNodeId, removeNode]
  );

  const onDragOver = useCallback((e: DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
  }, []);

  const onDrop = useCallback(
    (e: DragEvent) => {
      e.preventDefault();
      const raw = e.dataTransfer.getData("application/c8n-node");
      if (!raw) return;
      const item: PaletteItem = JSON.parse(raw);
      addNodeFromPalette(item);
    },
    [addNodeFromPalette]
  );

  return (
    <div className="h-full w-full" onKeyDown={handleKeyDown} tabIndex={0}>
      <div className="absolute left-4 top-4 z-10 flex flex-col gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900/95 p-3 shadow-xl backdrop-blur-sm">
        <div className="mb-1 flex items-center gap-2 px-1">
          <img src="/logo.png" alt="c8n" className="h-5 w-5" />
          <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
            Nodes
          </span>
        </div>
        {paletteItems.map((item) => (
          <button
            key={item.label}
            className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium transition-colors ${colorClasses[item.color]}`}
            onClick={() => addNodeFromPalette(item)}
            draggable
            onDragStart={(e) => {
              e.dataTransfer.setData("application/c8n-node", JSON.stringify(item));
              e.dataTransfer.effectAllowed = "move";
            }}
          >
            <PaletteIcon icon={item.icon} />
            {item.label}
          </button>
        ))}
      </div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        onNodeClick={(_, node) => setSelectedNode(node.id)}
        onPaneClick={() => setSelectedNode(null)}
        onDragOver={onDragOver}
        onDrop={onDrop}
        fitView
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{
          style: { stroke: "#52525b", strokeWidth: 2 },
          type: "smoothstep",
        }}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#27272a" />
        <Controls
          className="!rounded-xl !border !border-zinc-800 !bg-zinc-900/95 !shadow-xl [&>button]:!border-zinc-800 [&>button]:!bg-zinc-900 [&>button]:!text-zinc-400 [&>button:hover]:!bg-zinc-800"
        />
        <MiniMap
          className="!rounded-xl !border !border-zinc-800 !bg-zinc-900/95 !shadow-xl"
          nodeColor="#3f3f46"
          maskColor="rgba(0, 0, 0, 0.7)"
        />
      </ReactFlow>
    </div>
  );
}
