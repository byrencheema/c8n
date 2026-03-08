"use client";

import { useState, useRef } from "react";
import { useWorkflowStore } from "@/lib/store";
import { WorkflowEngine } from "@/lib/engine";

const badgeColors: Record<string, string> = {
  detection: "bg-purple-500/20 text-purple-400 border-purple-500/30",
  action: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
  error: "bg-red-500/20 text-red-400 border-red-500/30",
  info: "bg-blue-500/20 text-blue-400 border-blue-500/30",
};

export default function RunPanel() {
  const [expanded, setExpanded] = useState(false);
  const [apiKey, setApiKey] = useState(
    process.env.NEXT_PUBLIC_OVERSHOOT_API_KEY ?? ""
  );
  const engineRef = useRef<WorkflowEngine | null>(null);

  const { nodes, edges, isRunning, logs, setRunning, addLog, clearLogs, setMediaStream, clearMediaStreams } =
    useWorkflowStore();

  function handleStart() {
    if (!apiKey.trim()) {
      addLog({ type: "error", nodeId: "", message: "API key is required" });
      return;
    }
    const engine = new WorkflowEngine({ nodes, edges, addLog, onMediaStream: setMediaStream });
    engineRef.current = engine;
    setRunning(true);
    addLog({ type: "info", nodeId: "", message: "Workflow started" });
    engine.start(apiKey).catch((err) => {
      addLog({ type: "error", nodeId: "", message: `Start failed: ${err instanceof Error ? err.message : String(err)}` });
      setRunning(false);
    });
  }

  async function handleStop() {
    if (engineRef.current) {
      await engineRef.current.stop();
      engineRef.current = null;
    }
    setRunning(false);
    clearMediaStreams();
    addLog({ type: "info", nodeId: "", message: "Workflow stopped" });
  }

  function formatTime(iso: string) {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 flex flex-col border-t border-zinc-800 bg-zinc-950 shadow-2xl">
      <div className="flex items-center gap-3 px-4 py-2.5">
        <button
          onClick={isRunning ? handleStop : handleStart}
          className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
            isRunning
              ? "bg-red-600 text-white hover:bg-red-700"
              : "bg-emerald-600 text-white hover:bg-emerald-700"
          }`}
        >
          {isRunning ? "Stop" : "Start"}
        </button>

        <div className="flex items-center gap-2">
          {isRunning && (
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" />
            </span>
          )}
          <span className="text-xs text-zinc-400">
            {isRunning ? "Running" : "Idle"}
          </span>
        </div>

        <input
          type="password"
          placeholder="API Key"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          className="ml-2 rounded-md border border-zinc-700 bg-zinc-900 px-3 py-1 text-sm text-zinc-200 placeholder-zinc-500 outline-none focus:border-zinc-500"
        />

        <div className="ml-auto flex items-center gap-2">
          {logs.length > 0 && (
            <button
              onClick={clearLogs}
              className="rounded px-2 py-1 text-xs text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
            >
              Clear Log
            </button>
          )}
          <button
            onClick={() => setExpanded(!expanded)}
            className="rounded px-2 py-1 text-xs text-zinc-500 transition-colors hover:bg-zinc-800 hover:text-zinc-300"
          >
            {expanded ? "Collapse" : `Log (${logs.length})`}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="max-h-64 overflow-y-auto border-t border-zinc-800 px-4 py-2">
          {logs.length === 0 ? (
            <p className="py-4 text-center text-xs text-zinc-600">
              No log entries yet
            </p>
          ) : (
            <ul className="flex flex-col gap-1">
              {logs.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-start gap-2 rounded px-2 py-1 text-xs hover:bg-zinc-900"
                >
                  <span
                    className={`mt-0.5 shrink-0 rounded border px-1.5 py-0.5 text-[10px] font-medium uppercase ${badgeColors[entry.type]}`}
                  >
                    {entry.type}
                  </span>
                  <span className="shrink-0 text-zinc-600">
                    {formatTime(entry.timestamp)}
                  </span>
                  <span className="text-zinc-300">{entry.message}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
