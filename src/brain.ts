import { join } from "path";
import { homedir } from "os";
import { readdir, readFile, stat } from "fs/promises";

export const BRAIN_DIR = join(homedir(), "brain");

export interface NoteResult {
  path: string;
  relativePath: string;
  title: string;
  tags: string[];
  status: string;
  category: string;
  excerpt: string;
  matchedLines: string[];
  updated: string;
}

interface FrontmatterFields {
  title: string;
  tags: string[];
  status: string;
  updated: string;
}

function parseFrontmatter(content: string): FrontmatterFields {
  const result: FrontmatterFields = { title: "", tags: [], status: "", updated: "" };

  const fmMatch = content.match(/^---\n([\s\S]*?)\n---/);
  if (!fmMatch) return result;

  const fm = fmMatch[1];

  const titleMatch = fm.match(/^title:\s*(.+)$/m);
  if (titleMatch) result.title = titleMatch[1].trim();

  const tagsMatch = fm.match(/^tags:\s*\[([^\]]*)\]/m);
  if (tagsMatch) {
    result.tags = tagsMatch[1].split(",").map((t) => t.trim().replace(/^['"]|['"]$/g, "")).filter(Boolean);
  }

  const statusMatch = fm.match(/^status:\s*(.+)$/m);
  if (statusMatch) result.status = statusMatch[1].trim();

  const updatedMatch = fm.match(/^updated:\s*(.+)$/m);
  if (updatedMatch) result.updated = updatedMatch[1].trim();

  return result;
}

function getCategory(relativePath: string): string {
  const parts = relativePath.split("/");
  return parts.length > 1 ? parts[0] : "root";
}

function extractExcerpt(content: string, maxLen = 200): string {
  const withoutFm = content.replace(/^---\n[\s\S]*?\n---\n*/, "");
  const withoutHeading = withoutFm.replace(/^#\s+.*\n+/, "");
  const text = withoutHeading.trim();
  if (text.length <= maxLen) return text;
  return text.slice(0, maxLen).trimEnd() + "…";
}

function findMatchingLines(content: string, query: string, maxLines = 3): string[] {
  const lines = content.split("\n");
  const lower = query.toLowerCase();
  const matches: string[] = [];
  for (const line of lines) {
    if (line.toLowerCase().includes(lower) && line.trim().length > 0) {
      matches.push(line.trim());
      if (matches.length >= maxLines) break;
    }
  }
  return matches;
}

async function collectMarkdownFiles(dir: string, base: string): Promise<string[]> {
  const files: string[] = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith(".")) continue;
    if (entry.name === "claude") continue;
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectMarkdownFiles(full, base)));
    } else if (entry.name.endsWith(".md") && entry.name !== "INDEX.md" && entry.name !== "lastSynced.md") {
      files.push(full);
    }
  }
  return files;
}

export async function searchBrain(query: string, options?: { tag?: string; category?: string }): Promise<NoteResult[]> {
  const allFiles = await collectMarkdownFiles(BRAIN_DIR, BRAIN_DIR);
  const results: NoteResult[] = [];
  const lower = query.toLowerCase();

  for (const filePath of allFiles) {
    const content = await readFile(filePath, "utf-8");
    const relativePath = filePath.slice(BRAIN_DIR.length + 1);
    const category = getCategory(relativePath);
    const fm = parseFrontmatter(content);

    if (options?.category && category.toLowerCase() !== options.category.toLowerCase()) continue;
    if (options?.tag && !fm.tags.some((t) => t.toLowerCase() === options.tag!.toLowerCase())) continue;

    const contentMatch = content.toLowerCase().includes(lower);
    const tagMatch = fm.tags.some((t) => t.toLowerCase().includes(lower));
    const titleMatch = fm.title.toLowerCase().includes(lower) || relativePath.toLowerCase().includes(lower);

    if (!contentMatch && !tagMatch && !titleMatch) continue;

    const fileStat = await stat(filePath);

    results.push({
      path: filePath,
      relativePath,
      title: fm.title || relativePath.replace(/\.md$/, ""),
      tags: fm.tags,
      status: fm.status,
      category,
      excerpt: extractExcerpt(content),
      matchedLines: findMatchingLines(content, query),
      updated: fm.updated || fileStat.mtime.toISOString().slice(0, 10),
    });
  }

  results.sort((a, b) => b.updated.localeCompare(a.updated));
  return results;
}
