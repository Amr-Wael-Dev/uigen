# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev          # Start dev server with Turbopack
npm run build        # Production build
npm run lint         # Run ESLint
npm run test         # Run Vitest test suite
npm run setup        # Install deps + generate Prisma client + run migrations
npm run db:reset     # Force reset Prisma database
```

## Architecture

UIGen is an AI-powered React component generator with live preview. Users describe components in natural language; Claude generates code that is rendered instantly in an isolated iframe.

### Core Data Flow

```
User prompt (ChatInterface)
  → POST /api/chat/route.ts
  → Claude (via @ai-sdk/anthropic or MockLanguageModel)
  → Tool calls: str_replace_editor / file_manager
  → VirtualFileSystem (in-memory, no disk I/O)
  → FileSystemProvider (React context)
  → PreviewFrame (Babel transforms JSX → iframe renders live)
  → DB persistence (Prisma/SQLite, authenticated users only)
```

### Key Modules

**`/src/lib/file-system.ts`** — `VirtualFileSystem` class: all file state lives here as an in-memory tree. Serializes to JSON for API transmission and DB storage. No actual disk writes.

**`/src/app/api/chat/route.ts`** — Streaming AI endpoint. Receives messages + serialized file system, runs Claude with tools, persists result on completion.

**`/src/lib/provider.ts`** — Returns Claude (`claude-haiku-4-5`) when `ANTHROPIC_API_KEY` is set; falls back to `MockLanguageModel` that emits static tool calls simulating generation.

**`/src/lib/tools/`** — Two tools given to Claude:
- `str_replace_editor` — view/create/edit/undo files in the VFS
- `file_manager` — create/list/delete/rename directories and files

**`/src/lib/transform/jsx-transformer.ts`** — Babel Standalone transforms JSX/TS to JS client-side; builds import maps for iframe execution; no build step needed for preview.

**`/src/components/preview/PreviewFrame.tsx`** — Renders generated code in a sandboxed iframe. Entry point detection: `App.jsx`, `App.tsx`, `index.jsx`, etc.

**`/src/lib/contexts/`** — Two React contexts:
- `ChatProvider`: wraps Vercel AI SDK's `useChat`, handles tool call callbacks
- `FileSystemProvider`: holds VFS state, selected file, refresh triggers

**`/src/lib/prompts/generation.tsx`** — System prompt instructing Claude to use Tailwind CSS, place entry point at `/App.jsx`, and use `@/` import alias.

**`/src/actions/index.ts`** — Next.js server actions for auth (sign-up/in/out) and project CRUD.

### Auth & Persistence

- JWT sessions (HTTP-only cookies, 7-day expiry) via `jose` — see `/src/lib/auth.ts`
- SQLite via Prisma: `User` and `Project` tables; `Project.data` stores serialized VFS JSON, `Project.messages` stores chat history JSON
- Anonymous users can generate but nothing is saved; auth triggers persistence
- **DB schema**: always reference @prisma/schema.prisma to understand the structure of data stored in the DB

### Environment Variables

- `ANTHROPIC_API_KEY` — required for real generation; omit to use mock provider
- `JWT_SECRET` — falls back to `"development-secret-key"` if unset

### Path Alias

`@/*` maps to `/src/*` (configured in `tsconfig.json` and Vitest config).

## Code Style

- Use comments sparingly. Only add a comment when code is genuinely complex — a hidden constraint, subtle invariant, or non-obvious workaround. Default to no comments.
