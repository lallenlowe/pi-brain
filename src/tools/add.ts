import { Type } from "typebox";
import type { ToolDefinition } from "@mariozechner/pi-coding-agent";
import { join } from "path";
import { writeFile, readFile, mkdir } from "fs/promises";
import { existsSync } from "fs";
import { BRAIN_DIR } from "../brain.js";
import { textResult, errorResult } from "../tool-result.js";

const AddParams = Type.Object({
  title: Type.String({ description: "Note title" }),
  content: Type.String({ description: "Note content (markdown)" }),
  category: Type.String({
    description: "Category subdirectory: Projects, People, Ideas, Research, Learning, Reference, or Journal",
  }),
  tags: Type.Optional(Type.Array(Type.String(), { description: "Tags for the note" })),
});

interface AddDetails {
  path: string;
  relativePath: string;
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export const brainAddTool: ToolDefinition<typeof AddParams, AddDetails> = {
  name: "brain_add",
  label: "Brain Add",
  description:
    "Add a note to the user's personal knowledge base (~/brain). Use for quick capture of ideas, references, project notes, or learnings during conversation.",
  promptSnippet:
    "Quick-capture a note to ~/brain. Use when the user mentions a new idea, makes a decision worth recording, discovers a useful reference, or says something worth saving for later.",
  parameters: AddParams,
  async execute(_id, args) {
    try {
      const categoryDir = join(BRAIN_DIR, args.category);
      if (!existsSync(categoryDir)) {
        await mkdir(categoryDir, { recursive: true });
      }

      const filename = slugify(args.title) + ".md";
      const filePath = join(categoryDir, filename);
      const relativePath = `${args.category}/${filename}`;
      const today = new Date().toISOString().slice(0, 10);
      const tags = args.tags ?? [];

      const note = [
        "---",
        `title: ${args.title}`,
        `created: ${today}`,
        `updated: ${today}`,
        `tags: [${tags.join(", ")}]`,
        "links: []",
        "status: draft",
        "---",
        "",
        `# ${args.title}`,
        "",
        args.content,
        "",
      ].join("\n");

      if (existsSync(filePath)) {
        return textResult(`Note already exists at ${relativePath}. Use the edit tool to modify it.`, { path: filePath, relativePath });
      }

      await writeFile(filePath, note, "utf-8");

      await updateIndex(relativePath, args.title);

      return textResult(`Saved note: ${relativePath}`, { path: filePath, relativePath });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return errorResult(`Failed to add note: ${msg}`, { path: "", relativePath: "" });
    }
  },
};

async function updateIndex(relativePath: string, title: string): Promise<void> {
  const indexPath = join(BRAIN_DIR, "INDEX.md");
  if (!existsSync(indexPath)) return;

  const content = await readFile(indexPath, "utf-8");
  const recentHeader = "## Recent";
  const idx = content.indexOf(recentHeader);
  if (idx === -1) return;

  const newEntry = `- [${title}](${relativePath})`;
  const before = content.slice(0, idx + recentHeader.length);
  const after = content.slice(idx + recentHeader.length);

  const lines = after.split("\n").filter((l) => l.trim().length > 0);
  lines.unshift(newEntry);
  const trimmed = lines.slice(0, 10);

  const updated = before + "\n" + trimmed.join("\n") + "\n";
  await writeFile(indexPath, updated, "utf-8");
}
