"use client";

import { useEffect, useRef } from "react";
import { useWorkflowStore } from "@/lib/store";

function StreamPreview({ nodeId, stream }: { nodeId: string; stream: MediaStream }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream;
    }
    return () => {
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [stream]);

  return (
    <div className="flex flex-col gap-1">
      <span className="truncate font-mono text-[10px] text-zinc-500">{nodeId}</span>
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="aspect-video w-full rounded-lg bg-black object-cover"
      />
    </div>
  );
}

export default function VideoPreview() {
  const { mediaStreams, isRunning } = useWorkflowStore();
  const entries = Object.entries(mediaStreams);

  if (!isRunning || entries.length === 0) return null;

  return (
    <div className="absolute right-4 top-4 z-10 flex w-64 flex-col gap-2 rounded-xl border border-zinc-800 bg-zinc-900/95 p-3 shadow-xl backdrop-blur-sm">
      <span className="text-[10px] font-semibold uppercase tracking-widest text-zinc-500">
        Live Preview
      </span>
      {entries.map(([nodeId, stream]) => (
        <StreamPreview key={nodeId} nodeId={nodeId} stream={stream} />
      ))}
    </div>
  );
}
