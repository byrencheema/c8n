import type { RealtimeVision } from "overshoot";
import type {
  WorkflowNode,
  WorkflowEdge,
  SourceNodeData,
  DetectionNodeData,
  ActionNodeData,
  LogEntry,
} from "@/types/workflow";
import { startStream, stopStream, getMediaStream } from "@/lib/overshoot";
import { evaluateCondition } from "@/lib/condition";
import { executeAction } from "@/lib/actions";

interface EngineConfig {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  addLog: (entry: Omit<LogEntry, "id" | "timestamp">) => void;
  onMediaStream?: (sourceNodeId: string, stream: MediaStream | null) => void;
}

export class WorkflowEngine {
  private nodes: WorkflowNode[];
  private edges: WorkflowEdge[];
  private addLog: EngineConfig["addLog"];
  private onMediaStream: EngineConfig["onMediaStream"];
  private activeStreams: { vision: RealtimeVision; sourceNodeId: string }[] = [];

  constructor(config: EngineConfig) {
    this.nodes = config.nodes;
    this.edges = config.edges;
    this.addLog = config.addLog;
    this.onMediaStream = config.onMediaStream;
  }

  async start(apiKey: string): Promise<void> {
    const sourceNodes = this.nodes.filter((n) => n.type === "source");

    for (const sourceNode of sourceNodes) {
      const detectionEdges = this.edges.filter((e) => e.source === sourceNode.id);
      const detectionNodes = detectionEdges
        .map((e) => this.nodes.find((n) => n.id === e.target && n.type === "detection"))
        .filter(Boolean) as WorkflowNode[];

      for (const detectionNode of detectionNodes) {
        const actionEdges = this.edges.filter((e) => e.source === detectionNode.id);
        const actionNodes = actionEdges
          .map((e) => this.nodes.find((n) => n.id === e.target && n.type === "action"))
          .filter(Boolean) as WorkflowNode[];

        const sourceData = sourceNode.data as SourceNodeData;
        const detectionData = detectionNode.data as DetectionNodeData;

        this.addLog({
          type: "info",
          nodeId: sourceNode.id,
          message: `Starting stream: ${sourceData.label} → ${detectionData.label}`,
        });

        try {
          const vision = await startStream({
            apiKey,
            sourceType: sourceData.sourceType,
            cameraFacing: sourceData.cameraFacing,
            file: sourceData.file,
            prompt: detectionData.prompt,
            model: detectionData.model,
            mode: detectionData.mode,
            intervalSeconds: detectionData.intervalSeconds,
            clipLengthSeconds: detectionData.clipLengthSeconds,
            delaySeconds: detectionData.delaySeconds,
            targetFps: detectionData.targetFps,
            outputSchema: detectionData.outputSchema,
            onResult: (result) => {
              this.addLog({
                type: "detection",
                nodeId: detectionNode.id,
                message: result.ok ? `Result: ${result.result}` : `Error: ${result.error}`,
                data: result,
              });

              if (!result.ok) return;

              const conditionMet = evaluateCondition(detectionData.condition, result.result);
              if (!conditionMet) return;

              this.addLog({
                type: "info",
                nodeId: detectionNode.id,
                message: `Condition met: ${detectionData.condition}`,
              });

              for (const actionNode of actionNodes) {
                const actionData = actionNode.data as ActionNodeData;
                this.addLog({
                  type: "action",
                  nodeId: actionNode.id,
                  message: `Executing action: ${actionData.label}`,
                });

                executeAction(actionData, result.result).catch((err) => {
                  this.addLog({
                    type: "error",
                    nodeId: actionNode.id,
                    message: `Action failed: ${err instanceof Error ? err.message : String(err)}`,
                  });
                });
              }
            },
            onError: (error) => {
              this.addLog({
                type: "error",
                nodeId: detectionNode.id,
                message: `Stream error: ${error.message}`,
              });
            },
          });

          this.activeStreams.push({ vision, sourceNodeId: sourceNode.id });
          const stream = getMediaStream(vision);
          if (stream && this.onMediaStream) {
            this.onMediaStream(sourceNode.id, stream);
          }
        } catch (err) {
          this.addLog({
            type: "error",
            nodeId: sourceNode.id,
            message: `Failed to start stream: ${err instanceof Error ? err.message : String(err)}`,
          });
        }
      }
    }
  }

  async stop(): Promise<void> {
    const streams = this.activeStreams;
    this.activeStreams = [];
    await Promise.allSettled(streams.map((s) => stopStream(s.vision)));
    if (this.onMediaStream) {
      for (const s of streams) this.onMediaStream(s.sourceNodeId, null);
    }
  }
}
