import { Type } from "typebox";
import type { ToolDefinition } from "@mariozechner/pi-coding-agent";
import { searchBrain } from "../brain.js";
import { textResult, errorResult } from "../tool-result.js";

const SearchParams = Type.Object({
  query: Type.String({ description: "Search query — matches against note content, titles, and tags" }),
  tag: Type.Optional(Type.String({ description: "Filter results to notes with this tag" })),
  category: Type.Optional(
    Type.String({ description: "Filter results to a category (Projects, Ideas, Reference, BooxGo, etc.)" })
  ),
});

interface SearchDetails {
  resultCount: number;
  results: Array<{
    relativePath: string;
    title: string;
    tags: string[];
    category: string;
    status: string;
    updated: string;
  }>;
}

export const brainSearchTool: ToolDefinition<typeof SearchParams, SearchDetails> = {
  name: "brain_search",
  label: "Brain Search",
  description:
    "Search the user's personal knowledge base (~/brain) for notes, ideas, references, project info, and handwritten Boox notes. Use proactively when the user asks about their projects, infrastructure, ideas, or prior decisions.",
  promptSnippet:
    "Search ~/brain knowledge base. Use when the user references their projects, ideas, server setup, deploy steps, or anything that might be captured in their notes. Prefer this over asking the user to repeat information they may have already saved.",
  parameters: SearchParams,
  async execute(_id, args) {
    try {
      const results = await searchBrain(args.query, { tag: args.tag, category: args.category });

      if (results.length === 0) {
        return textResult(`No notes found matching "${args.query}".`, { resultCount: 0, results: [] });
      }

      const lines: string[] = [`Found ${results.length} note(s) matching "${args.query}":\n`];

      for (const r of results.slice(0, 10)) {
        lines.push(`## ${r.title}`);
        lines.push(`**Path:** ${r.relativePath} | **Category:** ${r.category} | **Updated:** ${r.updated}`);
        if (r.tags.length > 0) lines.push(`**Tags:** ${r.tags.join(", ")}`);
        if (r.matchedLines.length > 0) {
          lines.push("**Matches:**");
          for (const line of r.matchedLines) {
            lines.push(`> ${line}`);
          }
        } else {
          lines.push(r.excerpt);
        }
        lines.push("");
      }

      if (results.length > 10) {
        lines.push(`_...and ${results.length - 10} more results._`);
      }

      return textResult(lines.join("\n"), {
        resultCount: results.length,
        results: results.map((r) => ({
          relativePath: r.relativePath,
          title: r.title,
          tags: r.tags,
          category: r.category,
          status: r.status,
          updated: r.updated,
        })),
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return errorResult(`Brain search failed: ${msg}`, { resultCount: 0, results: [] });
    }
  },
};
