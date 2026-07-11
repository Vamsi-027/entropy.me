# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev       # Start Next.js dev server (localhost:3000)
npm run build     # Production build
npm run lint      # ESLint check
npm run seed      # Re-seed Supermemory with hardcoded journey entries (tsx scripts/seed-memories.ts)
```

The app requires Supermemory running locally at `127.0.0.1:6767`. The `.supermemory/` directory holds the local database. Without it running, all `/api/*` routes will fail.

## Architecture

**Entropy.me** is a "conversational time travel" identity dashboard. It renders a user's personal history as a living knowledge graph, then allows LLM-powered chat with temporal personas ("Past You" locked to a cutoff date vs. "Future You" extrapolating the full timeline).

### Request Flow

1. `app/page.tsx` (single page, full-screen layout) owns the `cutoffTimestamp` state that acts as the temporal lens for the entire app.
2. `components/Timeline.tsx` — vertical step-selector that emits a new `cutoffTimestamp` on click. Marker dates are hardcoded in `TIMELINE_MARKERS`.
3. `components/GraphView.tsx` — fetches `/api/graph`, runs a custom force-directed physics simulation via `requestAnimationFrame` (no D3), colors nodes by type and grays out future nodes (timestamp > cutoff).
4. `components/ChatInterface.tsx` — 6-tab workspace (Solo Reflect, Timeline Debate, Multi-Agent, Decision Replay, Git Terminal, Idea Space). All LLM calls go through `/api/chat` as SSE streams.

### API Routes (`app/api/`)

| Route | Method | Purpose |
|---|---|---|
| `/api/chat` | POST | Builds persona-scoped system prompt from Supermemory docs, streams LLM response |
| `/api/graph` | GET | Fetches all tagged docs from Supermemory, expands metadata into typed nodes + links |
| `/api/ingest` | POST | Accepts journal entries (pre-structured or markdown with date headers) and writes to Supermemory |

### Library Layer (`lib/`)

- **`lib/supermemory.ts`** — single Supermemory client instance pointed at `127.0.0.1:6767`. Keys come from `SUPERMEMORY_API_KEY` / `SUPERMEMORY_BASE_URL`.
- **`lib/llm.ts`** — provider-agnostic streaming wrapper. Priority order: `OPENAI_API_KEY` (gpt-4o-mini) → `USE_OLLAMA=true` → `GEMINI_API_KEY` (gemini-2.5-flash). Always returns a `ReadableStream<string>`.

### Data Model

All documents are tagged `containerTag: "entropy-me-ghost"`. Each document's `metadata` carries:

```ts
{
  timestamp: number,     // Unix ms
  dateStr: string,       // "YYYY-MM-DD"
  skills: string,        // JSON-serialized array
  beliefs: string,       // JSON-serialized array
  decisions: string,     // JSON-serialized array
  projects: string,      // JSON-serialized array
  weight: string,        // JSON-serialized object
}
```

All nested arrays are **double-serialized as JSON strings** to satisfy Supermemory's flat metadata constraint. The API routes must `JSON.parse()` each field before use.

### Graph Node Types

`document` · `skill` · `belief` · `decision` · `project` — each gets a distinct color in GraphView. Nodes with `timestamp > cutoffTimestamp` render greyed-out.

### Seeding

`app/page.tsx` has an inline `handleTriggerSeed` function with hardcoded journey entries that POSTs to `/api/ingest`. `scripts/seed-memories.ts` is a separate standalone seed script runnable via `npm run seed`.

## Environment Variables (`.env.local`)

```
SUPERMEMORY_API_KEY=...
SUPERMEMORY_API_URL=http://127.0.0.1:6767
SUPERMEMORY_BASE_URL=http://127.0.0.1:6767
OPENAI_API_KEY=...          # Primary LLM (gpt-4o-mini)
GEMINI_API_KEY=...          # Fallback LLM
USE_OLLAMA=true             # Optional local Ollama fallback
OLLAMA_BASE_URL=...         # Default: http://localhost:11434
OLLAMA_MODEL=...            # Default: llama3
GEMINI_MODEL=...            # Default: gemini-2.5-flash
```
