---
name: brain
description: "Create and manage a personal knowledge base in ~/brain. Use for adding notes, searching knowledge, linking ideas, listing categories, reviewing past entries, and quick-capturing ideas from conversation. Activates on /brain commands and proactively during normal conversation when save-worthy moments arise."
metadata:
  short-description: Personal knowledge base in ~/brain as markdown files
---

# Brain — Personal Knowledge Base

You manage a personal knowledge base stored as markdown files in `~/brain`.

## Directory Structure

The knowledge base lives at `~/brain` with these category subdirectories:

```
~/brain/
├── INDEX.md          # master index of all notes
├── Projects/         # active and past project notes
├── People/           # contacts, collaborators, meeting notes
├── Ideas/            # raw ideas, brainstorms, what-ifs
├── Research/         # deep dives, technical investigations
├── Learning/         # things being studied, TILs, course notes
├── Reference/        # bookmarks, cheat sheets, how-tos
├── Journal/          # daily logs, reflections, status updates
└── BooxGo/           # handwritten notes synced from Boox tablet (managed by boox-sync skill)
```

### Subdirectories within categories

Categories can contain subdirectories to group related notes (e.g., `Projects/my-app/`, `Ideas/work/`). These are user-created and organic — **never hardcode or prescribe specific subdirectory names**.

When working with categories that have subdirectories:
- **Discover** what exists: `ls ~/brain/{Category}/` to see both files and subdirs
- **Respect** the structure: when adding a note that clearly belongs in an existing subdir, place it there
- **Offer** to create a new subdir when a user is adding multiple related notes to the same category
- **List/search** recursively: always use `find` or `grep -r` to include notes in subdirs
- **Never flatten**: don't move notes out of subdirs into the parent category
- **Show paths** relative to the category when listing: `Projects/my-app/setup.md`, not just `setup.md`

## Bootstrap

On first use (or if `~/brain` doesn't exist), create the full directory structure and INDEX.md:

```bash
mkdir -p ~/brain/{Projects,People,Ideas,Research,Learning,Reference,Journal}
```

Create `~/brain/INDEX.md` if it doesn't exist:

```markdown
# Brain Index

Personal knowledge base. Last updated: {date}.

## Categories

- [Projects](Projects/) — active and past project notes
- [People](People/) — contacts, collaborators, meeting notes
- [Ideas](Ideas/) — raw ideas, brainstorms, what-ifs
- [Research](Research/) — deep dives, technical investigations
- [Learning](Learning/) — things being studied, TILs, course notes
- [Reference](Reference/) — bookmarks, cheat sheets, how-tos
- [Journal](Journal/) — daily logs, reflections, status updates

## Recent

<!-- 10 most recently modified notes, auto-updated -->
```

## Note Format

Every note is a `.md` file with YAML frontmatter:

```markdown
---
title: {title}
created: {YYYY-MM-DD}
updated: {YYYY-MM-DD}
tags: [{tag1}, {tag2}]
links: [{related-note-filename}, ...]
status: {draft|active|archived}
---

# {Title}

{content}
```

### File Naming

- Lowercase, hyphens for spaces: `my-cool-project.md`
- No dates in filenames (dates go in frontmatter)
- Keep names short but descriptive

## Commands

### `add` — Create a new note

Ask the user for:
1. **Category** — which subdirectory (present as options)
2. **Title** — name of the note
3. **Tags** — optional comma-separated tags
4. **Content** — what to write (can be brief, you'll help flesh it out)

Then:
- Create the file with proper frontmatter
- Generate a sensible filename from the title
- If the category has existing subdirectories and the note clearly belongs in one, place it there (e.g., a Hearth-related project note goes in `Projects/Hearth/`)
- If none fit, place it directly in the category root — don't create a new subdir for a single note
- Update INDEX.md recent section
- Suggest related existing notes to link

### `find` / `search` — Search the knowledge base

Search across all notes using:
1. **grep** for full-text search across content
2. **frontmatter tags** for tag-based filtering
3. **category browsing** for directory-based exploration

Present results with title, category, tags, and a brief excerpt. Offer to open/read any result.

When searching, always search recursively to include subdirectories:
```bash
# Full-text search (recursive, includes subdirs)
grep -rl "{query}" ~/brain/ --include="*.md"

# Tag search
grep -rl "tags:.*{tag}" ~/brain/ --include="*.md"
```

Show results with their full relative path: `Projects/MX/audit-automation.md`, not just `audit-automation.md`.

### `list` — Browse a category

List all notes in a category, sorted by last updated. Show:
- Title (from frontmatter)
- Relative path within the category (if in a subdirectory)
- Status
- Tags
- Created/updated dates

If the category has subdirectories, show them as groups:
```
Projects/
  Hearth/
    - Todos (active, 2026-05-12)
  MX/
    - audit-automation (draft, 2026-05-12)
    - payment-risk (draft, 2026-05-12)
  - standalone-note (draft, 2026-05-10)
```

Always search recursively with `find ~/brain/{Category} -name '*.md'`. If no category specified, show counts per category (including notes in subdirs) and ask which to browse.

### `link` — Connect related notes

Given a note, find and suggest related notes based on:
- Shared tags
- Similar titles
- Content overlap

Then update the `links` frontmatter array in both notes (bidirectional linking).

### `review` — Surface notes for review

Show notes that might need attention:
- **Drafts** — notes with `status: draft`
- **Stale** — notes not updated in 30+ days
- **Orphans** — notes with no links to other notes
- **Recent** — last 5 modified notes

### `journal` — Quick daily journal entry

Shortcut for adding a journal entry:
- Auto-names file as `{YYYY-MM-DD}.md`
- If today's entry exists, append to it instead of creating new
- Sets title to the date
- Prompts for content

### `tag` — Manage tags

- `tag list` — show all tags across all notes with counts
- `tag find {tag}` — find all notes with a specific tag
- `tag add {note} {tags}` — add tags to an existing note
- `tag remove {note} {tags}` — remove tags from a note

### `status` — Overview dashboard

Show a summary:
- Total notes per category (count recursively to include subdirs; show subdir breakdown for categories that have them)
- Recent activity (last 5 modified, with full relative paths)
- Tag cloud (top 10 tags by frequency)
- Draft count
- Orphan count

### `triage` — Enrich BooxGo notes

Scan `~/brain/BooxGo/` for markdown files that lack proper frontmatter. For each:

1. Read the content and determine appropriate tags, title, and status
2. Add YAML frontmatter (title, created, updated, tags, links, status) — preserve existing content exactly
3. Suggest links to related notes elsewhere in the brain
4. Add bidirectional links if the user approves

Do NOT move files out of BooxGo — the boox-sync skill manages that directory and expects files to stay in place. Only enrich them with metadata.

Skip image files (.png) and the `lastSynced.md` tracking file.

When triaging, process notes in small batches (3-5 at a time) and show the user what you're adding before writing, so they can correct tags or skip personal/sensitive notes.

### `promote` — Copy reference-worthy content to Reference/

When information from any source (Claude auto-memory, BooxGo notes, conversation context) would be useful outside of its current location:

1. Create a proper Reference note in `~/brain/Reference/` with full frontmatter
2. Link it to related notes
3. Update INDEX.md

Never move or modify the source — only copy the information into a new Reference note.

## Updating INDEX.md

After any write operation (add, link, journal, tag changes), update the "Recent" section of `~/brain/INDEX.md` with the 10 most recently modified notes:

```bash
find ~/brain -name "*.md" -not -name "INDEX.md" -newer ~/brain/INDEX.md | head -10
```

Use `stat` or `find` to get modification times and sort by most recent.

## Interaction Style

- Be concise when listing/searching — use tables or bullet lists
- When creating notes, help the user capture their thoughts quickly — don't over-structure
- Suggest tags and links proactively based on existing content
- For journal entries, keep it frictionless — minimal questions, just capture the thought
- When the user says something vague like "/brain add my meeting with Sarah", infer: category=People, ask minimal follow-up

## Conversational Quick Capture

During normal conversation (not just `/brain` commands), watch for moments worth saving:

- **New ideas:** The user says "we could build X" or "what if we did Y" — offer to capture it in Ideas/
- **Decisions:** A meaningful technical or project decision is made — offer to capture it in Projects/ or Research/
- **Useful references:** A URL, command, config snippet, or external resource proves useful — offer to capture it in Reference/
- **People context:** The user mentions a collaborator, their role, or relationship — offer to capture in People/
- **Learnings:** The user discovers something non-obvious or resolves a tricky problem — offer to capture in Learning/

**How to offer:** Keep it lightweight. One sentence: "Want me to save that to brain?" If the user says yes, capture it immediately with sensible defaults — don't ask a bunch of follow-up questions. Infer category, tags, and title from context. If the user says no or ignores it, move on without repeating.

**When NOT to offer:**
- Routine code changes, bug fixes, or task execution — these belong in git history
- Information already in the brain or Claude auto-memory
- Sensitive/personal content unless the user explicitly wants to save it
- More than once per conversation for similar types of content — don't nag

## Important Rules

1. **Always check if ~/brain exists** before any operation. Bootstrap if needed.
2. **Never delete notes** without explicit confirmation. Prefer archiving (status: archived).
3. **Preserve existing content** — when updating, only modify what's needed.
4. **Keep INDEX.md current** after every write operation.
5. **Bidirectional links** — when linking A→B, also link B→A.
6. **Dates are absolute** — always use YYYY-MM-DD format, never relative dates.
7. **BooxGo is read-and-enrich only** — never move or delete files in BooxGo/. The boox-sync skill owns that directory.
8. **Claude auto-memory is read-only** — never move, edit, or delete files in ~/brain/claude/. Copy data out if needed.
