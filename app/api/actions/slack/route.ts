import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { webhookUrl, message } = await request.json();

    if (!webhookUrl || !message) {
      return NextResponse.json(
        { error: "Missing required fields: webhookUrl, message" },
        { status: 400 }
      );
    }

    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: message }),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Slack webhook failed with status ${response.status}` },
        { status: 502 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to send Slack message" },
      { status: 500 }
    );
  }
}
