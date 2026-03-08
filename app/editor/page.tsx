"use client";

import { useEffect, useRef, useCallback } from "react";
import { useWorkflowStore } from "@/lib/store";
import FlowEditor from "@/components/editor/flow-editor";
import NodeConfigPanel from "@/components/editor/node-config-panel";
import RunPanel from "@/components/editor/run-panel";
import VideoPreview from "@/components/editor/video-preview";

export default function EditorPage() {
  const { nodes, edges, load, save } = useWorkflowStore();
  const loaded = useRef(false);

  useEffect(() => {
    if (!loaded.current) {
      load();
      loaded.current = true;
    }
  }, [load]);

  const saveTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const debouncedSave = useCallback(() => {
    if (saveTimeout.current) clearTimeout(saveTimeout.current);
    saveTimeout.current = setTimeout(() => save(), 500);
  }, [save]);

  useEffect(() => {
    if (loaded.current) {
      debouncedSave();
    }
  }, [nodes, edges, debouncedSave]);

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-zinc-950">
      <div className="relative flex-1 pb-12">
        <FlowEditor />
        <VideoPreview />
      </div>
      <NodeConfigPanel />
      <RunPanel />
    </div>
  );
}
