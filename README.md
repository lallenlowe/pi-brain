# pi-brain

A [pi](https://github.com/nicobrinkkemper/pi-coding-agent) extension for managing a personal knowledge base stored as markdown files in `~/brain`.

## Features

- **`brain_search`** — full-text search across all notes, with optional tag and category filters
- **`brain_add`** — quick-capture notes from conversation with auto-generated frontmatter
- **Brain skill** — comprehensive knowledge base management with commands for linking, tagging, reviewing, triaging Boox notes, and more

The search tool has a `promptSnippet` that encourages the agent to proactively check the knowledge base when the user references projects, infrastructure, or prior decisions — no explicit command needed.

## Install

```bash
pi install pi-brain
```

Or for local development:

```jsonc
// ~/.pi/agent/settings.json
{
  "packages": ["../../Projects/pi-brain"]
}
```

## Knowledge Base Structure

```
~/brain/
├── INDEX.md          # master index
├── Projects/         # project notes
├── People/           # contacts, collaborators
├── Ideas/            # brainstorms, what-ifs
├── Research/         # deep dives
├── Learning/         # TILs, course notes
├── Reference/        # cheat sheets, how-tos
├── Journal/          # daily logs
└── BooxGo/           # handwritten notes from Boox tablet
```

Notes use YAML frontmatter with title, tags, links, and status fields. See the skill file for the full format specification.

## Tools

### `brain_search`

Search notes by content, title, or tags. Returns matched lines and excerpts.

```
query: "deploy"           # required — search term
tag: "infrastructure"     # optional — filter by tag
category: "Reference"     # optional — filter by category
```

### `brain_add`

Quick-capture a note during conversation.

```
title: "New idea"         # required
content: "The details..." # required
category: "Ideas"         # required
tags: ["tag1", "tag2"]    # optional
```

## License

MIT
