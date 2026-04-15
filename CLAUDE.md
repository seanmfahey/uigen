# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# First-time setup (install deps + generate Prisma client + run migrations)
npm run setup

# Development server (Turbopack, with Node.js compat shim)
npm run dev

# Build
npm run build

# Lint
npm lint

# Run all tests
npm test

# Run a single test file
npx vitest run src/lib/__tests__/file-system.test.ts

# Reset database
npm run db:reset
```

`NODE_OPTIONS='--require ./node-compat.cjs'` is prepended to all Next.js commands via the npm scripts — this is required for compatibility and should not be removed.

## Architecture

UIGen is an AI-powered React component generator. Users describe a component in a chat interface; Claude generates files into an in-memory virtual file system; the preview pane renders those files live in a sandboxed iframe.

### Data flow

1. **Chat** — `ChatProvider` (`src/lib/contexts/chat-context.tsx`) wraps the Vercel AI SDK `useChat` hook and sends messages to `POST /api/chat` along with the current serialized VFS state.
2. **AI route** (`src/app/api/chat/route.ts`) — Streams a response from Claude (or a `MockLanguageModel` when no API key is set) using two tools: `str_replace_editor` and `file_manager`. On finish, persists messages + VFS to the DB if the user is authenticated.
3. **Tool calls → VFS** — `FileSystemProvider` (`src/lib/contexts/file-system-context.tsx`) intercepts tool calls via `handleToolCall` and applies mutations to the `VirtualFileSystem` instance (`src/lib/file-system.ts`).
4. **Preview** — `PreviewFrame` (`src/components/preview/PreviewFrame.tsx`) watches `refreshTrigger` from the file system context. On each change it calls `createImportMap` + `createPreviewHTML` (`src/lib/transform/jsx-transformer.ts`) to compile all VFS files via Babel Standalone, create blob URLs, and write an `importmap`-based HTML document into a sandboxed `<iframe>`. Third-party packages are resolved from `esm.sh` at runtime.

### Virtual file system

`VirtualFileSystem` (`src/lib/file-system.ts`) is a pure in-memory tree with no disk I/O. It serializes to/from `Record<string, FileNode>` for transport over HTTP and storage in the SQLite `Project.data` column (JSON string). The singleton `fileSystem` export is not used in the app — each context instantiates its own.

### AI provider

`getLanguageModel()` in `src/lib/provider.ts` returns:
- `anthropic("claude-haiku-4-5")` if `ANTHROPIC_API_KEY` is set
- `MockLanguageModel` otherwise (returns static component demos)

The system prompt (`src/lib/prompts/generation.tsx`) instructs the model to always create `/App.jsx` first and use `@/` as the import alias for local files.

### Auth

JWT-based sessions stored in an `httpOnly` cookie (`auth-token`). `src/lib/auth.ts` issues and verifies tokens with `jose`. Users can also use the app anonymously; anonymous work is tracked in `src/lib/anon-work-tracker.ts` and survives a sign-up flow.

### Database

SQLite via Prisma. Schema: `User` (id, email, bcrypt password) → `Project` (id, name, userId?, messages JSON, data JSON). The generated client lives in `src/generated/prisma`. Reference `prisma/schema.prisma` for the authoritative data structure.

### Testing

Vitest with jsdom + React Testing Library. Tests live alongside source in `__tests__` subdirectories. Path aliases (`@/`) are resolved via `vite-tsconfig-paths`.
