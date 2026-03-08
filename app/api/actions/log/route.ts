import { NextResponse } from "next/server";
import { appendFile } from "fs/promises";
import { join } from "path";

export async function POST(request: Request) {
  try {
    const { filename, result } = await request.json();

    if (!filename || !result) {
      return NextResponse.json(
        { error: "Missing required fields: filename, result" },
        { status: 400 }
      );
    }

    const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "");
    const filePath = join(process.cwd(), safeName);
    const entry = JSON.stringify({ timestamp: new Date().toISOString(), result: JSON.parse(result) }) + "\n";

    await appendFile(filePath, entry, "utf-8");

    return NextResponse.json({ success: true, path: filePath });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to write log" },
      { status: 500 }
    );
  }
}

export async function GET() {
  const { readFile } = await import("fs/promises");
  const { join } = await import("path");

  try {
    const filePath = join(process.cwd(), "detections.jsonl");
    const content = await readFile(filePath, "utf-8");
    const lines = content.trim().split("\n").filter(Boolean).map((l) => JSON.parse(l));
    return NextResponse.json({ entries: lines });
  } catch {
    return NextResponse.json({ entries: [] });
  }
}
