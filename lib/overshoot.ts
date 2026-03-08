import { RealtimeVision } from "overshoot";
import type { SourceType, CameraFacing, ProcessingMode } from "@/types/workflow";

interface StreamConfig {
  apiKey: string;
  sourceType: SourceType;
  cameraFacing: CameraFacing;
  file?: File;
  prompt: string;
  model: string;
  mode: ProcessingMode;
  intervalSeconds: number;
  clipLengthSeconds: number;
  delaySeconds: number;
  targetFps: number;
  outputSchema: string;
  onResult: (result: { result: string; ok: boolean; error?: string | null }) => void;
  onError?: (error: Error) => void;
}

export async function startStream(config: StreamConfig): Promise<RealtimeVision> {
  const source =
    config.sourceType === "camera"
      ? { type: "camera" as const, cameraFacing: config.cameraFacing }
      : { type: "video" as const, file: config.file! };

  let outputSchema: object | undefined;
  try {
    outputSchema = JSON.parse(config.outputSchema);
  } catch {
    outputSchema = undefined;
  }

  const vision = new RealtimeVision({
    apiKey: config.apiKey,
    model: config.model,
    prompt: config.prompt,
    source,
    mode: config.mode,
    frameProcessing:
      config.mode === "frame"
        ? { interval_seconds: config.intervalSeconds }
        : undefined,
    clipProcessing:
      config.mode === "clip"
        ? {
            clip_length_seconds: config.clipLengthSeconds,
            delay_seconds: config.delaySeconds,
            target_fps: config.targetFps,
          }
        : undefined,
    outputSchema,
    onResult: config.onResult,
    onError: config.onError,
  });

  await vision.start();
  return vision;
}

export async function stopStream(vision: RealtimeVision): Promise<void> {
  await vision.stop();
}

export function getMediaStream(vision: RealtimeVision): MediaStream | null {
  return vision.getMediaStream();
}
