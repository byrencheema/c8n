"use client";

import { useWorkflowStore } from "@/lib/store";
import type {
  SourceNodeData,
  DetectionNodeData,
  ActionNodeData,
  WorkflowNode,
} from "@/types/workflow";

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">{label}</span>
      {children}
    </label>
  );
}

const inputClass =
  "w-full rounded-lg border border-zinc-700/50 bg-zinc-800/50 px-3 py-2 text-sm text-zinc-200 outline-none transition-colors placeholder:text-zinc-600 focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600";

const selectClass =
  "w-full rounded-lg border border-zinc-700/50 bg-zinc-800/50 px-3 py-2 text-sm text-zinc-200 outline-none transition-colors focus:border-zinc-600 focus:ring-1 focus:ring-zinc-600";

function SourceConfig({
  data,
  onChange,
}: {
  data: SourceNodeData;
  onChange: (d: Partial<SourceNodeData>) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <Field label="Source Type">
        <select
          className={selectClass}
          value={data.sourceType}
          onChange={(e) => onChange({
            sourceType: e.target.value as SourceNodeData["sourceType"],
            label: e.target.value === "camera" ? "Camera" : "Video File",
          })}
        >
          <option value="camera">Camera</option>
          <option value="video">Video File</option>
        </select>
      </Field>
      {data.sourceType === "camera" && (
        <Field label="Camera Facing">
          <select
            className={selectClass}
            value={data.cameraFacing}
            onChange={(e) => onChange({ cameraFacing: e.target.value as SourceNodeData["cameraFacing"] })}
          >
            <option value="user">Front (User)</option>
            <option value="environment">Back (Environment)</option>
          </select>
        </Field>
      )}
      {data.sourceType === "video" && (
        <Field label="Video File">
          <input
            type="file"
            accept="video/*"
            className="w-full text-sm text-zinc-400 file:mr-3 file:rounded-lg file:border-0 file:bg-zinc-800 file:px-3 file:py-1.5 file:text-sm file:text-zinc-200 file:cursor-pointer hover:file:bg-zinc-700"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onChange({ file: file as unknown as File });
            }}
          />
          {data.file && (
            <span className="text-[11px] text-zinc-500">{(data.file as unknown as File).name}</span>
          )}
        </Field>
      )}
    </div>
  );
}

function DetectionConfig({
  data,
  onChange,
}: {
  data: DetectionNodeData;
  onChange: (d: Partial<DetectionNodeData>) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <Field label="Prompt">
        <textarea
          className={`${inputClass} min-h-[80px] resize-y`}
          value={data.prompt}
          placeholder="Describe what to detect..."
          onChange={(e) => onChange({ prompt: e.target.value })}
        />
      </Field>
      <Field label="Model">
        <select
          className={selectClass}
          value={data.model}
          onChange={(e) => onChange({ model: e.target.value })}
        >
          <option value="Qwen/Qwen3.5-9B">Qwen3.5-9B</option>
          <option value="google/gemma-3-4b-it">gemma-3-4b-it</option>
          <option value="meta-llama/Llama-3.2-11B-Vision-Instruct">Llama-3.2-11B-Vision</option>
          <option value="mistralai/Mistral-Small-3.1-24B-Instruct-2503">Mistral-Small-3.1-24B</option>
        </select>
      </Field>
      <Field label="Mode">
        <select
          className={selectClass}
          value={data.mode}
          onChange={(e) => onChange({ mode: e.target.value as DetectionNodeData["mode"] })}
        >
          <option value="frame">Frame</option>
          <option value="clip">Clip</option>
        </select>
      </Field>
      <Field label="Output Schema">
        <textarea
          className={`${inputClass} min-h-[80px] resize-y font-mono text-xs`}
          value={data.outputSchema}
          onChange={(e) => onChange({ outputSchema: e.target.value })}
        />
      </Field>
      <Field label="Condition">
        <input
          className={inputClass}
          value={data.condition}
          placeholder="result.detected === true"
          onChange={(e) => onChange({ condition: e.target.value })}
        />
      </Field>
      {data.mode === "frame" && (
        <Field label="Interval (seconds)">
          <input
            className={inputClass}
            type="number"
            min={0.1}
            step={0.1}
            value={data.intervalSeconds}
            onChange={(e) => onChange({ intervalSeconds: parseFloat(e.target.value) || 1 })}
          />
        </Field>
      )}
      {data.mode === "clip" && (
        <>
          <Field label="Clip Length (seconds)">
            <input
              className={inputClass}
              type="number"
              min={0.5}
              step={0.5}
              value={data.clipLengthSeconds}
              onChange={(e) => onChange({ clipLengthSeconds: parseFloat(e.target.value) || 1 })}
            />
          </Field>
          <Field label="Delay (seconds)">
            <input
              className={inputClass}
              type="number"
              min={0}
              step={0.5}
              value={data.delaySeconds}
              onChange={(e) => onChange({ delaySeconds: parseFloat(e.target.value) || 0 })}
            />
          </Field>
          <Field label="Target FPS">
            <input
              className={inputClass}
              type="number"
              min={1}
              step={1}
              value={data.targetFps}
              onChange={(e) => onChange({ targetFps: parseInt(e.target.value) || 6 })}
            />
          </Field>
        </>
      )}
    </div>
  );
}

function EmailConfig({
  data,
  onChange,
}: {
  data: Extract<ActionNodeData, { actionType: "email" }>;
  onChange: (d: Partial<ActionNodeData>) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <Field label="To">
        <input
          className={inputClass}
          value={data.to}
          placeholder="recipient@example.com"
          onChange={(e) => onChange({ to: e.target.value })}
        />
      </Field>
      <Field label="Subject">
        <input
          className={inputClass}
          value={data.subject}
          onChange={(e) => onChange({ subject: e.target.value })}
        />
      </Field>
      <Field label="Body Template">
        <textarea
          className={`${inputClass} min-h-[80px] resize-y`}
          value={data.bodyTemplate}
          onChange={(e) => onChange({ bodyTemplate: e.target.value })}
        />
      </Field>
    </div>
  );
}

function SlackConfig({
  data,
  onChange,
}: {
  data: Extract<ActionNodeData, { actionType: "slack" }>;
  onChange: (d: Partial<ActionNodeData>) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <Field label="Webhook URL">
        <input
          className={inputClass}
          value={data.webhookUrl}
          placeholder="https://hooks.slack.com/..."
          onChange={(e) => onChange({ webhookUrl: e.target.value })}
        />
      </Field>
      <Field label="Message Template">
        <textarea
          className={`${inputClass} min-h-[80px] resize-y`}
          value={data.messageTemplate}
          onChange={(e) => onChange({ messageTemplate: e.target.value })}
        />
      </Field>
    </div>
  );
}

function WebhookConfig({
  data,
  onChange,
}: {
  data: Extract<ActionNodeData, { actionType: "webhook" }>;
  onChange: (d: Partial<ActionNodeData>) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <Field label="URL">
        <input
          className={inputClass}
          value={data.url}
          placeholder="https://api.example.com/webhook"
          onChange={(e) => onChange({ url: e.target.value })}
        />
      </Field>
      <Field label="Method">
        <select
          className={selectClass}
          value={data.method}
          onChange={(e) => onChange({ method: e.target.value as "POST" | "GET" | "PUT" })}
        >
          <option value="POST">POST</option>
          <option value="GET">GET</option>
          <option value="PUT">PUT</option>
        </select>
      </Field>
      <Field label="Headers Template">
        <textarea
          className={`${inputClass} min-h-[60px] resize-y font-mono text-xs`}
          value={data.headersTemplate}
          onChange={(e) => onChange({ headersTemplate: e.target.value })}
        />
      </Field>
      <Field label="Body Template">
        <textarea
          className={`${inputClass} min-h-[80px] resize-y font-mono text-xs`}
          value={data.bodyTemplate}
          onChange={(e) => onChange({ bodyTemplate: e.target.value })}
        />
      </Field>
    </div>
  );
}

function ActionConfig({
  data,
  onChange,
}: {
  data: ActionNodeData;
  onChange: (d: Partial<ActionNodeData>) => void;
}) {
  switch (data.actionType) {
    case "email":
      return <EmailConfig data={data} onChange={onChange} />;
    case "slack":
      return <SlackConfig data={data} onChange={onChange} />;
    case "webhook":
      return <WebhookConfig data={data} onChange={onChange} />;
    case "alert":
      return (
        <div className="flex flex-col gap-4">
          <Field label="Message Template">
            <textarea
              className={`${inputClass} min-h-[80px] resize-y`}
              value={data.messageTemplate}
              placeholder="Alert: {{result}}"
              onChange={(e) => onChange({ messageTemplate: e.target.value })}
            />
          </Field>
          <p className="text-[11px] text-zinc-500">
            Shows a browser notification (or fallback alert). Use {"{{result}}"} for detection data.
          </p>
          <button
            onClick={() => {
              if ("Notification" in window && Notification.permission !== "granted") {
                Notification.requestPermission();
              }
            }}
            className="rounded-lg border border-orange-500/20 bg-orange-500/10 px-3 py-2 text-xs font-medium text-orange-400 transition-colors hover:bg-orange-500/20"
          >
            Enable Notifications
          </button>
        </div>
      );
    case "log":
      return (
        <div className="flex flex-col gap-4">
          <Field label="Filename">
            <input
              className={inputClass}
              value={data.filename}
              placeholder="detections.jsonl"
              onChange={(e) => onChange({ filename: e.target.value })}
            />
          </Field>
          <p className="text-[11px] text-zinc-500">
            Results are appended as JSON lines to this file in the project root.
          </p>
        </div>
      );
  }
}

const typeLabels: Record<string, string> = {
  source: "Source",
  detection: "Detection",
  action: "Action",
};

const typeBorderColors: Record<string, string> = {
  source: "border-blue-500",
  detection: "border-purple-500",
  action: "border-emerald-500",
};

export default function NodeConfigPanel() {
  const { nodes, selectedNodeId, updateNodeData, removeNode, setSelectedNode } =
    useWorkflowStore();

  const selectedNode: WorkflowNode | undefined = nodes.find(
    (n) => n.id === selectedNodeId
  );

  if (!selectedNode) return null;

  const nodeType = selectedNode.type!;
  const onChange = (data: Partial<SourceNodeData | DetectionNodeData | ActionNodeData>) => {
    updateNodeData(selectedNode.id, data);
  };

  return (
    <div className="animate-in slide-in-from-right duration-200 flex h-full w-80 flex-col border-l border-zinc-800 bg-zinc-900/95 backdrop-blur-sm">
      <div className={`flex items-center justify-between border-b border-zinc-800 px-4 py-3 border-l-2 ${typeBorderColors[nodeType]}`}>
        <div>
          <h3 className="text-sm font-semibold text-zinc-200">{typeLabels[nodeType]}</h3>
          <p className="text-[11px] text-zinc-500">{selectedNode.id}</p>
        </div>
        <button
          onClick={() => setSelectedNode(null)}
          className="rounded-lg p-1.5 text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4">
        {nodeType === "source" && (
          <SourceConfig data={selectedNode.data as SourceNodeData} onChange={onChange} />
        )}
        {nodeType === "detection" && (
          <DetectionConfig data={selectedNode.data as DetectionNodeData} onChange={onChange} />
        )}
        {nodeType === "action" && (
          <ActionConfig data={selectedNode.data as ActionNodeData} onChange={onChange} />
        )}
      </div>

      <div className="border-t border-zinc-800 p-4">
        <button
          onClick={() => {
            removeNode(selectedNode.id);
            setSelectedNode(null);
          }}
          className="w-full rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-400 transition-colors hover:bg-red-500/20"
        >
          Delete Node
        </button>
      </div>
    </div>
  );
}
