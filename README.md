<p align="center">
  <img src="public/logo.png" alt="c8n" width="120" />
</p>

<h1 align="center">c8n</h1>

<p align="center">Visual workflow automation powered by camera feeds. Wire up camera sources to AI vision models, set detection conditions, and trigger actions — all through a node-based editor.</p>

**Camera → Detect → Act**

## How It Works

Build workflows by connecting three types of nodes:

1. **Source** — webcam or video file input
2. **Detection** — define a prompt, pick a vision model, set a structured output schema and trigger condition
3. **Action** — fire when the condition is met (browser alert, email, Slack, webhook, or file log)

The engine streams frames from each source to [Overshoot](https://overshoot.ai) vision models, evaluates your condition against the structured response, and executes connected actions on match.

## Setup

```bash
bun install
```

Create a `.env` file:

```
NEXT_PUBLIC_OVERSHOOT_API_KEY=your_overshoot_api_key
```

```bash
bun dev
```

Open [localhost:3000](http://localhost:3000).

## Stack

- Next.js 16 (App Router)
- React Flow for the node editor
- Overshoot JS SDK for real-time vision
- Zustand for state
- Tailwind CSS v4

## Actions

| Type | Config Required |
|------|----------------|
| Browser Alert | None |
| Log to File | Filename |
| Email | Recipient, subject, body (uses Resend) |
| Slack | Webhook URL |
| Webhook | URL, method, headers, body |

All action templates support `{{result}}` interpolation with the detection output.
