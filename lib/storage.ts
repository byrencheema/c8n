import type { Workflow } from "@/types/workflow";

const STORAGE_KEY = "c8n-workflows";
const ACTIVE_KEY = "c8n-active-workflow";

export function saveWorkflows(workflows: Workflow[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(workflows));
}

export function loadWorkflows(): Workflow[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveActiveWorkflowId(id: string) {
  localStorage.setItem(ACTIVE_KEY, id);
}

export function loadActiveWorkflowId(): string | null {
  return localStorage.getItem(ACTIVE_KEY);
}
