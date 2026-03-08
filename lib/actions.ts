import type { ActionNodeData } from "@/types/workflow";

function templateReplace(template: string, resultData: string): string {
  return template.replaceAll("{{result}}", resultData);
}

export async function executeAction(actionData: ActionNodeData, resultData: string): Promise<void> {
  switch (actionData.actionType) {
    case "email": {
      await fetch("/api/actions/email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: actionData.to,
          subject: templateReplace(actionData.subject, resultData),
          body: templateReplace(actionData.bodyTemplate, resultData),
        }),
      });
      break;
    }
    case "slack": {
      await fetch("/api/actions/slack", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          webhookUrl: actionData.webhookUrl,
          message: templateReplace(actionData.messageTemplate, resultData),
        }),
      });
      break;
    }
    case "webhook": {
      await fetch("/api/actions/webhook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: actionData.url,
          method: actionData.method,
          headers: templateReplace(actionData.headersTemplate, resultData),
          body: templateReplace(actionData.bodyTemplate, resultData),
        }),
      });
      break;
    }
    case "alert": {
      const message = templateReplace(actionData.messageTemplate, resultData);
      if (typeof window !== "undefined" && "Notification" in window && Notification.permission === "granted") {
        new Notification("c8n Alert", { body: message });
      } else {
        alert(message);
      }
      break;
    }
    case "log": {
      await fetch("/api/actions/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: actionData.filename,
          result: resultData,
        }),
      });
      break;
    }
  }
}
