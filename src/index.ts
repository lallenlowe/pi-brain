import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import { brainSearchTool } from "./tools/search.js";
import { brainAddTool } from "./tools/add.js";

export default function brainExtension(pi: ExtensionAPI): void {
  pi.registerTool(brainSearchTool);
  pi.registerTool(brainAddTool);
}
