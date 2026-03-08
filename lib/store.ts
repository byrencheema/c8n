import { create } from "zustand";
import {
  applyNodeChanges,
  applyEdgeChanges,
  addEdge,
  type OnNodesChange,
  type OnEdgesChange,
  type OnConnect,
  type Connection,
} from "@xyflow/react";
import type {
  WorkflowNode,
  WorkflowEdge,
  LogEntry,
  SourceNodeData,
  DetectionNodeData,
  ActionNodeData,
  ActionType,
} from "@/types/workflow";
import {
  saveWorkflows,
  loadWorkflows,
  saveActiveWorkflowId,
  loadActiveWorkflowId,
} from "@/lib/storage";

interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;
  workflowId: string;
  workflowName: string;
  isRunning: boolean;
  logs: LogEntry[];
  mediaStreams: Record<string, MediaStream>;

  onNodesChange: OnNodesChange<WorkflowNode>;
  onEdgesChange: OnEdgesChange;
  onConnect: OnConnect;
  setSelectedNode: (id: string | null) => void;
  addNode: (node: WorkflowNode) => void;
  updateNodeData: (id: string, data: Partial<SourceNodeData | DetectionNodeData | ActionNodeData>) => void;
  removeNode: (id: string) => void;
  setRunning: (running: boolean) => void;
  addLog: (entry: Omit<LogEntry, "id" | "timestamp">) => void;
  clearLogs: () => void;
  setMediaStream: (sourceNodeId: string, stream: MediaStream | null) => void;
  clearMediaStreams: () => void;
  save: () => void;
  load: () => void;
  setWorkflowName: (name: string) => void;
}

function generateId() {
  return Math.random().toString(36).substring(2, 10);
}

const defaultSourceData: SourceNodeData = {
  label: "Camera",
  sourceType: "camera",
  cameraFacing: "user",
};

const defaultDetectionData: DetectionNodeData = {
  label: "Detection",
  prompt: "",
  model: "Qwen/Qwen3.5-9B",
  mode: "frame",
  outputSchema: '{\n  "type": "object",\n  "properties": {\n    "detected": { "type": "boolean" },\n    "description": { "type": "string" }\n  },\n  "required": ["detected"]\n}',
  condition: "result.detected === true",
  intervalSeconds: 2,
  clipLengthSeconds: 1,
  delaySeconds: 1,
  targetFps: 6,
};

const defaultActionData: Record<ActionType, ActionNodeData> = {
  email: {
    label: "Email",
    actionType: "email",
    to: "",
    subject: "Detection Alert",
    bodyTemplate: "Detection triggered: {{result}}",
  },
  slack: {
    label: "Slack",
    actionType: "slack",
    webhookUrl: "",
    messageTemplate: "Detection triggered: {{result}}",
  },
  webhook: {
    label: "Webhook",
    actionType: "webhook",
    url: "",
    method: "POST",
    headersTemplate: '{"Content-Type": "application/json"}',
    bodyTemplate: '{"result": "{{result}}"}',
  },
  log: {
    label: "Log to File",
    actionType: "log",
    filename: "detections.jsonl",
  },
  alert: {
    label: "Browser Alert",
    actionType: "alert",
    messageTemplate: "Detection triggered: {{result}}",
  },
};

export function getDefaultData(
  type: "source" | "detection" | "action",
  actionType?: ActionType
): SourceNodeData | DetectionNodeData | ActionNodeData {
  if (type === "source") return { ...defaultSourceData };
  if (type === "detection") return { ...defaultDetectionData };
  return { ...defaultActionData[actionType ?? "webhook"] };
}

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: [],
  edges: [],
  selectedNodeId: null,
  workflowId: generateId(),
  workflowName: "Untitled Workflow",
  isRunning: false,
  logs: [],
  mediaStreams: {},

  onNodesChange: (changes) =>
    set({ nodes: applyNodeChanges(changes, get().nodes) as WorkflowNode[] }),

  onEdgesChange: (changes) =>
    set({ edges: applyEdgeChanges(changes, get().edges) }),

  onConnect: (connection: Connection) => {
    const { nodes, edges } = get();
    const sourceNode = nodes.find((n) => n.id === connection.source);
    const targetNode = nodes.find((n) => n.id === connection.target);
    if (!sourceNode || !targetNode) return;

    const validConnections: Record<string, string[]> = {
      source: ["detection"],
      detection: ["action"],
    };
    if (!validConnections[sourceNode.type!]?.includes(targetNode.type!)) return;

    set({ edges: addEdge(connection, edges) });
  },

  setSelectedNode: (id) => set({ selectedNodeId: id }),

  addNode: (node) => set({ nodes: [...get().nodes, node] }),

  updateNodeData: (id, data) =>
    set({
      nodes: get().nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } } : n
      ) as WorkflowNode[],
    }),

  removeNode: (id) => {
    const { nodes, edges, selectedNodeId } = get();
    set({
      nodes: nodes.filter((n) => n.id !== id),
      edges: edges.filter((e) => e.source !== id && e.target !== id),
      selectedNodeId: selectedNodeId === id ? null : selectedNodeId,
    });
  },

  setRunning: (running) => set({ isRunning: running }),

  addLog: (entry) =>
    set({
      logs: [
        { ...entry, id: generateId(), timestamp: new Date().toISOString() },
        ...get().logs,
      ].slice(0, 200),
    }),

  clearLogs: () => set({ logs: [] }),

  setMediaStream: (sourceNodeId, stream) =>
    set((state) => {
      const next = { ...state.mediaStreams };
      if (stream) next[sourceNodeId] = stream;
      else delete next[sourceNodeId];
      return { mediaStreams: next };
    }),

  clearMediaStreams: () => set({ mediaStreams: {} }),

  save: () => {
    const { nodes, edges, workflowId, workflowName } = get();
    const workflows = loadWorkflows();
    const now = new Date().toISOString();
    const idx = workflows.findIndex((w) => w.id === workflowId);
    const workflow = {
      id: workflowId,
      name: workflowName,
      nodes,
      edges,
      createdAt: idx >= 0 ? workflows[idx].createdAt : now,
      updatedAt: now,
    };
    if (idx >= 0) workflows[idx] = workflow;
    else workflows.push(workflow);
    saveWorkflows(workflows);
    saveActiveWorkflowId(workflowId);
  },

  load: () => {
    const activeId = loadActiveWorkflowId();
    if (!activeId) return;
    const workflows = loadWorkflows();
    const workflow = workflows.find((w) => w.id === activeId);
    if (!workflow) return;
    set({
      workflowId: workflow.id,
      workflowName: workflow.name,
      nodes: workflow.nodes as WorkflowNode[],
      edges: workflow.edges,
    });
  },

  setWorkflowName: (name) => set({ workflowName: name }),
}));
