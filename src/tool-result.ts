import type { AgentToolResult } from "@mariozechner/pi-coding-agent";

export function textResult<T>(text: string, details: T): AgentToolResult<T> {
  return {
    content: [{ type: "text", text }],
    details,
  };
}

export function errorResult<T>(message: string, details: T): AgentToolResult<T> {
  return {
    content: [{ type: "text", text: message }],
    details,
  };
}
