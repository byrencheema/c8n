import { NextResponse } from "next/server";

export async function POST(request: Request) {
  try {
    const { url, method, headers, body } = await request.json();

    if (!url || !method) {
      return NextResponse.json(
        { error: "Missing required fields: url, method" },
        { status: 400 }
      );
    }

    let parsedHeaders: Record<string, string> = {};
    if (headers) {
      try {
        parsedHeaders = JSON.parse(headers);
      } catch {
        return NextResponse.json(
          { error: "Invalid headers JSON" },
          { status: 400 }
        );
      }
    }

    const response = await fetch(url, {
      method,
      headers: parsedHeaders,
      body: method !== "GET" ? body : undefined,
    });

    return NextResponse.json({
      success: true,
      status: response.status,
      statusText: response.statusText,
    });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Webhook request failed" },
      { status: 500 }
    );
  }
}
