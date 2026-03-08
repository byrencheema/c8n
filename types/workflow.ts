import type { Node, Edge } from "@xyflow/react";

export type SourceType = "camera" | "video";
export type CameraFacing = "user" | "environment";
export type ActionType = "email" | "slack" | "webhook" | "log" | "alert";
export type ProcessingMode = "frame" | "clip";

export interface SourceNodeData {
  [key: string]: unknown;
  label: string;
  sourceType: SourceType;
  cameraFacing: CameraFacing;
  file?: File;
}

export interface DetectionNodeData {
  [key: string]: unknown;
  label: string;
  prompt: string;
  model: string;
  mode: ProcessingMode;
  outputSchema: string;
  condition: string;
  intervalSeconds: number;
  clipLengthSeconds: number;
  delaySeconds: number;
  targetFps: number;
}

export interface EmailActionData {
  [key: string]: unknown;
  label: string;
  actionType: "email";
  to: string;
  subject: string;
  bodyTemplate: string;
}

export interface SlackActionData {
  [key: string]: unknown;
  label: string;
  actionType: "slack";
  webhookUrl: string;
  messageTemplate: string;
}

export interface WebhookActionData {
  [key: string]: unknown;
  label: string;
  actionType: "webhook";
  url: string;
  method: "POST" | "GET" | "PUT";
  headersTemplate: string;
  bodyTemplate: string;
}

export interface LogActionData {
  [key: string]: unknown;
  label: string;
  actionType: "log";
  filename: string;
}

export interface AlertActionData {
  [key: string]: unknown;
  label: string;
  actionType: "alert";
  messageTemplate: string;
}

export type ActionNodeData = EmailActionData | SlackActionData | WebhookActionData | LogActionData | AlertActionData;

export type SourceNode = Node<SourceNodeData, "source">;
export type DetectionNode = Node<DetectionNodeData, "detection">;
export type ActionNode = Node<ActionNodeData, "action">;

export type WorkflowNode = SourceNode | DetectionNode | ActionNode;
export type WorkflowEdge = Edge;

export interface Workflow {
  id: string;
  name: string;
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  createdAt: string;
  updatedAt: string;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  type: "detection" | "action" | "error" | "info";
  nodeId: string;
  message: string;
  data?: unknown;
}
