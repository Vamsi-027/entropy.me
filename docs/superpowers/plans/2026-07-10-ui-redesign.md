# Entropy.me UI Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rewrite the entire Entropy.me UI from scratch with a minimal, clinical/product aesthetic inspired by kargul.studio — centered chat as hero, `⌘K` command palette for all secondary navigation, no sidebars or tab rows.

**Architecture:** Single `app/page.tsx` owns all shared state (temporal lens, persona, active mode, overlays, chat messages). Ten focused components handle rendering — each with one clear responsibility. API routes and lib files are untouched.

**Tech Stack:** Next.js 16.2.10, React 19, TypeScript, Tailwind CSS v4 (PostCSS, CSS-first), Inter (Google Fonts), lucide-react for icons, jest + @testing-library/react for unit tests.

## Global Constraints

- Next.js 16.2.10 App Router — `"use client"` on all components with hooks/state
- React 19.2.4 — no legacy patterns, no class components
- Tailwind v4 — no `tailwind.config.js`; arbitrary values via `bg-[#F5F5F5]` syntax
- Inter is the ONLY font — no Outfit, no monospace except inside TerminalPanel
- Page background: `#F5F5F5`; surface/cards: `#FFFFFF`; borders: `#E5E5E5`; text: `#171717` primary, `#737373` muted
- All `<input>` elements must have `data-gramm="false"`
- `suppressHydrationWarning` stays on `<html>` in layout.tsx
- No changes to `app/api/`, `lib/supermemory.ts`, `lib/llm.ts`
- Desktop-first — no responsive breakpoints, no mobile layout
- No gradients, no box shadows on chrome elements (only palette/dropdown cards)
- Transition: `transition-all duration-150` for color/bg changes; `duration-200` for palette/dropdown
- Max panel width: 640px, centered

---

## File Map

| File | Action | Responsibility |
|---|---|---|
| `lib/types.ts` | **Create** | Shared TS types: `Message`, `ActiveMode`, `Persona`, `Fork` |
| `app/layout.tsx` | **Modify** | Remove Outfit, keep Inter only |
| `app/globals.css` | **Modify** | Remove `--font-display`, add animation keyframes |
| `components/TimelineDropdown.tsx` | **Create** | `TIMELINE_MARKERS` export + dropdown card UI |
| `components/Header.tsx` | **Create** | Sticky 52px header: wordmark, timeline pill, ⌘K/← Chat pill |
| `components/ChatPanel.tsx` | **Create** | Hero chat panel: messages, empty state, persona toggle, fork banner |
| `components/InputBar.tsx` | **Create** | Fixed bottom bar: +, pill input, send button |
| `components/CommandPalette.tsx` | **Create** | ⌘K overlay: search + grouped items (modes, timeline, actions) |
| `components/modes/DebatePanel.tsx` | **Create** | Two-column past vs future debate |
| `components/modes/AgentsPanel.tsx` | **Create** | 2×2 multi-agent evaluation grid |
| `components/modes/DecisionsPanel.tsx` | **Create** | Left list + right detail decision replay |
| `components/modes/TerminalPanel.tsx` | **Create** | Dark terminal with `entropy >` prompt |
| `components/modes/EmbeddingPanel.tsx` | **Create** | SVG t-SNE scatter plot + detail panel |
| `app/page.tsx` | **Rewrite** | Root: all shared state, seed logic, ⌘K keyboard shortcut |
| `components/ChatInterface.tsx` | **Delete** | Replaced by ChatPanel + mode components |
| `components/GraphView.tsx` | **Delete** | Replaced by EmbeddingPanel |
| `components/Timeline.tsx` | **Delete** | Replaced by TimelineDropdown |
| `jest.config.ts` | **Create** | Next.js 16 jest config using `next/jest` |
| `jest.setup.ts` | **Create** | `@testing-library/jest-dom` import |

---

## Task 1: Foundation — types, layout, globals, jest

**Files:**
- Create: `lib/types.ts`
- Modify: `app/layout.tsx`
- Modify: `app/globals.css`
- Create: `jest.config.ts`
- Create: `jest.setup.ts`

**Interfaces:**
- Produces: `Message`, `ActiveMode`, `Persona`, `Fork` types used by all subsequent tasks

- [ ] **Step 1: Install jest dependencies**

```bash
npm install -D jest jest-environment-jsdom @testing-library/react @testing-library/dom @testing-library/jest-dom ts-node @types/jest
```

Expected: packages added to `package.json` devDependencies, no errors.

- [ ] **Step 2: Create `lib/types.ts`**

```ts
export interface Message {
  id: string;
  role: "user" | "past" | "future";
  content: string;
  timestamp: number;
}

export type ActiveMode =
  | "chat"
  | "debate"
  | "agents"
  | "decisions"
  | "terminal"
  | "embedding";

export type Persona = "past" | "future";

export type Fork = "reality" | "zoho" | "startup";
```

- [ ] **Step 3: Write failing test for types**

Create `__tests__/types.test.ts`:

```ts
import type { Message, ActiveMode, Persona, Fork } from "@/lib/types";

describe("types", () => {
  it("Message role is user, past, or future", () => {
    const msg: Message = {
      id: "1",
      role: "past",
      content: "hello",
      timestamp: 0,
    };
    expect(msg.role).toBe("past");
  });

  it("ActiveMode includes all 6 modes", () => {
    const modes: ActiveMode[] = [
      "chat", "debate", "agents", "decisions", "terminal", "embedding",
    ];
    expect(modes).toHaveLength(6);
  });
});
```

- [ ] **Step 4: Create `jest.config.ts`**

```ts
import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

const config: Config = {
  coverageProvider: "v8",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
};

export default createJestConfig(config);
```

- [ ] **Step 5: Create `jest.setup.ts`**

```ts
import "@testing-library/jest-dom";
```

- [ ] **Step 6: Add `test` script to `package.json`**

Open `package.json` and add `"test": "jest"` to the `"scripts"` block:

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint",
  "seed": "tsx scripts/seed-memories.ts",
  "test": "jest"
}
```

- [ ] **Step 7: Run the type test**

```bash
npm test -- __tests__/types.test.ts
```

Expected output: `PASS __tests__/types.test.ts` with 2 passing tests.

- [ ] **Step 8: Update `app/layout.tsx`**

Remove `Outfit` import and `outfit.variable`. Keep only `Inter`:

```tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Entropy.me — Navigate Your Timeline",
  description: "A timeline-based self-reflection assistant powered by Supermemory Local.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} h-full antialiased`}
    >
      <body
        data-gramm="false"
        data-enable-grammarly="false"
        className="h-full bg-[#F5F5F5] text-[#171717] antialiased"
      >
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 9: Update `app/globals.css`**

Remove `--font-display` line and add animation keyframes. The full file:

```css
@import "tailwindcss" source(none);

@source "./**/*.{js,ts,jsx,tsx,md,html}";
@source "../components/**/*.{js,ts,jsx,tsx,md,html}";

@theme {
  --font-sans: var(--font-inter), sans-serif;

  --color-bg-base: #F5F5F5;
  --color-bg-surface: #FFFFFF;
  --color-border-subtle: #E5E5E5;
  --color-border-accent: #A3A3A3;

  --color-text-primary: #171717;
  --color-text-secondary: #737373;
}

:root {
  --background: #F5F5F5;
  --foreground: #171717;
}

body {
  background-color: var(--background);
  color: var(--foreground);
  font-family: var(--font-sans);
}

/* Scrollbars */
::-webkit-scrollbar { width: 4px; height: 4px; }
::-webkit-scrollbar-track { background: #F5F5F5; }
::-webkit-scrollbar-thumb { background: #E5E5E5; border-radius: 2px; }
::-webkit-scrollbar-thumb:hover { background: #D4D4D4; }

/* Animations */
@keyframes fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes slide-down {
  from { opacity: 0; transform: translateY(-8px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes slide-down-fast {
  from { opacity: 0; transform: translateY(-6px); }
  to { opacity: 1; transform: translateY(0); }
}

.animate-fade-in {
  animation: fade-in 200ms ease;
}

.animate-slide-down {
  animation: slide-down 200ms ease-out;
}

.animate-slide-down-fast {
  animation: slide-down-fast 150ms ease-out;
}

/* Dot loading animation */
@keyframes dot-pulse {
  0%, 80%, 100% { opacity: 0.2; }
  40% { opacity: 1; }
}

.dot-1 { animation: dot-pulse 1.2s ease-in-out infinite; }
.dot-2 { animation: dot-pulse 1.2s ease-in-out 0.4s infinite; }
.dot-3 { animation: dot-pulse 1.2s ease-in-out 0.8s infinite; }
```

- [ ] **Step 10: Verify build**

```bash
npm run build
```

Expected: Compiles successfully. If Outfit is referenced anywhere else, fix it.

- [ ] **Step 11: Commit**

```bash
git add lib/types.ts app/layout.tsx app/globals.css jest.config.ts jest.setup.ts __tests__/types.test.ts package.json package-lock.json
git commit -m "feat: foundation — shared types, Inter-only layout, animation keyframes, jest setup"
```

---

## Task 2: TimelineDropdown + Header

**Files:**
- Create: `components/TimelineDropdown.tsx`
- Create: `components/Header.tsx`
- Create: `__tests__/TimelineDropdown.test.tsx`

**Interfaces:**
- Produces:
  - `TIMELINE_MARKERS` (named export from `TimelineDropdown.tsx`) — array of `{ label, dateStr, timestamp, text }`
  - `TimelineDropdown` default export — props: `{ cutoffTimestamp: number, onSelect: (ts: number, dateStr: string) => void, onClose: () => void }`
  - `Header` default export — props: `{ persona, cutoffDateStr, activeMode, isTimelineDropdownOpen, onToggleTimelineDropdown, onOpenCommandPalette, onReturnToChat }`

- [ ] **Step 1: Write failing test for TimelineDropdown**

Create `__tests__/TimelineDropdown.test.tsx`:

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import TimelineDropdown, { TIMELINE_MARKERS } from "@/components/TimelineDropdown";

describe("TimelineDropdown", () => {
  it("renders all 6 timeline markers", () => {
    render(
      <TimelineDropdown
        cutoffTimestamp={TIMELINE_MARKERS[1].timestamp}
        onSelect={jest.fn()}
        onClose={jest.fn()}
      />
    );
    expect(screen.getAllByRole("button")).toHaveLength(6);
  });

  it("calls onSelect with correct timestamp when a marker is clicked", () => {
    const onSelect = jest.fn();
    render(
      <TimelineDropdown
        cutoffTimestamp={TIMELINE_MARKERS[0].timestamp}
        onSelect={onSelect}
        onClose={jest.fn()}
      />
    );
    fireEvent.click(screen.getByText("2025-08"));
    expect(onSelect).toHaveBeenCalledWith(
      TIMELINE_MARKERS[1].timestamp,
      TIMELINE_MARKERS[1].dateStr
    );
  });

  it("shows filled dot for active marker", () => {
    const { container } = render(
      <TimelineDropdown
        cutoffTimestamp={TIMELINE_MARKERS[2].timestamp}
        onSelect={jest.fn()}
        onClose={jest.fn()}
      />
    );
    // Active marker dot has bg-[#171717] class
    const dots = container.querySelectorAll(".rounded-full");
    // There are 6 dots; the active one (index 2) has the filled class
    expect(dots[2].className).toContain("bg-\\[\\#171717\\]");
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

```bash
npm test -- __tests__/TimelineDropdown.test.tsx
```

Expected: FAIL — `Cannot find module '@/components/TimelineDropdown'`

- [ ] **Step 3: Create `components/TimelineDropdown.tsx`**

```tsx
"use client";

import React, { useEffect, useRef } from "react";

export const TIMELINE_MARKERS = [
  {
    label: "2025-03",
    dateStr: "2025-03-10",
    timestamp: new Date("2025-03-10").getTime(),
    text: "SLU Coursework & BitTorrent Simulator",
  },
  {
    label: "2025-08",
    dateStr: "2025-08-15",
    timestamp: new Date("2025-08-15").getTime(),
    text: "Zoho Backend & Career ML Pivot",
  },
  {
    label: "2025-11",
    dateStr: "2025-11-12",
    timestamp: new Date("2025-11-12").getTime(),
    text: "Medusa, SamCars & Systems Build",
  },
  {
    label: "2026-02",
    dateStr: "2026-02-22",
    timestamp: new Date("2026-02-22").getTime(),
    text: "SLU AutoML & ATS Resume Roasts",
  },
  {
    label: "2026-06",
    dateStr: "2026-06-18",
    timestamp: new Date("2026-06-18").getTime(),
    text: "Karpathy GPT & Agentic AI Focus",
  },
  {
    label: "2026-07",
    dateStr: "2026-07-10",
    timestamp: new Date("2026-07-10").getTime(),
    text: "Entropy.me Launch & Branding",
  },
];

interface TimelineDropdownProps {
  cutoffTimestamp: number;
  onSelect: (timestamp: number, dateStr: string) => void;
  onClose: () => void;
}

export default function TimelineDropdown({
  cutoffTimestamp,
  onSelect,
  onClose,
}: TimelineDropdownProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute top-[calc(100%+8px)] right-0 w-[280px] bg-white border border-[#E5E5E5] rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.06)] z-50 overflow-hidden animate-slide-down-fast"
    >
      {TIMELINE_MARKERS.map((marker) => {
        const isActive = cutoffTimestamp === marker.timestamp;
        return (
          <button
            key={marker.label}
            onClick={() => {
              onSelect(marker.timestamp, marker.dateStr);
              onClose();
            }}
            className="w-full flex items-start gap-3 px-4 py-3 hover:bg-[#F5F5F5] transition-colors duration-150 text-left"
          >
            <span
              className={`mt-[3px] w-2 h-2 rounded-full border flex-shrink-0 transition-colors duration-150 ${
                isActive
                  ? "bg-[#171717] border-[#171717]"
                  : "bg-white border-[#E5E5E5]"
              }`}
            />
            <div>
              <div
                className={`text-[11px] font-semibold leading-none ${
                  isActive ? "text-[#171717]" : "text-[#737373]"
                }`}
              >
                {marker.label}
              </div>
              <div className="text-[11px] text-[#737373] mt-1 leading-snug">
                {marker.text}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
```

- [ ] **Step 4: Run test — expect it to pass**

```bash
npm test -- __tests__/TimelineDropdown.test.tsx
```

Expected: `PASS __tests__/TimelineDropdown.test.tsx` (3 tests pass). The dot-class test may need adjustment if the Tailwind class escaping differs — if so, change that assertion to check for `isActive` via button text color instead.

- [ ] **Step 5: Create `components/Header.tsx`**

```tsx
"use client";

import React from "react";
import type { ActiveMode, Persona } from "@/lib/types";

interface HeaderProps {
  persona: Persona;
  cutoffDateStr: string;
  activeMode: ActiveMode;
  isTimelineDropdownOpen: boolean;
  onToggleTimelineDropdown: () => void;
  onOpenCommandPalette: () => void;
  onReturnToChat: () => void;
}

export default function Header({
  persona,
  cutoffDateStr,
  activeMode,
  onToggleTimelineDropdown,
  onOpenCommandPalette,
  onReturnToChat,
}: HeaderProps) {
  const personaLabel = persona === "past" ? "Past You" : "Future You";
  const dateLabel = cutoffDateStr.substring(0, 7); // "YYYY-MM"

  return (
    <header className="fixed top-0 left-0 right-0 h-[52px] bg-white border-b border-[#E5E5E5] z-40 flex items-center justify-between px-6">
      <span className="text-[13px] font-bold tracking-[0.12em] text-[#171717] select-none">
        ENTROPY.ME
      </span>

      <div className="flex items-center gap-2">
        {/* Timeline pill — always visible */}
        <div className="relative">
          <button
            onClick={onToggleTimelineDropdown}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5E5E5] bg-white text-[11px] font-medium text-[#171717] hover:bg-[#F5F5F5] transition-colors duration-150 select-none"
          >
            {personaLabel} · {dateLabel}
            <span className="text-[9px] text-[#737373]">▾</span>
          </button>
        </div>

        {/* Command / Back pill */}
        {activeMode === "chat" ? (
          <button
            onClick={onOpenCommandPalette}
            className="px-3 py-1.5 rounded-full border border-[#E5E5E5] bg-white text-[11px] text-[#737373] hover:bg-[#F5F5F5] transition-colors duration-150 select-none"
          >
            ⌘K
          </button>
        ) : (
          <button
            onClick={onReturnToChat}
            className="px-3 py-1.5 rounded-full border border-[#E5E5E5] bg-white text-[11px] text-[#737373] hover:bg-[#F5F5F5] transition-colors duration-150 select-none"
          >
            ← Chat
          </button>
        )}
      </div>
    </header>
  );
}
```

- [ ] **Step 6: Verify build**

```bash
npm run build
```

Expected: Compiles successfully.

- [ ] **Step 7: Commit**

```bash
git add components/TimelineDropdown.tsx components/Header.tsx __tests__/TimelineDropdown.test.tsx
git commit -m "feat: add Header and TimelineDropdown components"
```

---

## Task 3: ChatPanel

**Files:**
- Create: `components/ChatPanel.tsx`
- Create: `__tests__/ChatPanel.test.tsx`

**Interfaces:**
- Consumes: `Message`, `Persona`, `Fork` from `@/lib/types`
- Produces: `ChatPanel` default export — props:
  ```ts
  {
    messages: Message[];
    isLoading: boolean;
    persona: Persona;
    cutoffDateStr: string;
    selectedFork: Fork;
    onPersonaChange: (p: Persona) => void;
    onClearFork: () => void;
  }
  ```

- [ ] **Step 1: Write failing test**

Create `__tests__/ChatPanel.test.tsx`:

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import ChatPanel from "@/components/ChatPanel";
import type { Message } from "@/lib/types";

const defaultProps = {
  messages: [] as Message[],
  isLoading: false,
  persona: "past" as const,
  cutoffDateStr: "2025-08-15",
  selectedFork: "reality" as const,
  onPersonaChange: jest.fn(),
  onClearFork: jest.fn(),
};

describe("ChatPanel", () => {
  it("shows empty state when messages array is empty", () => {
    render(<ChatPanel {...defaultProps} messages={[]} />);
    expect(
      screen.getByText("Adjust the timeline and ask anything.")
    ).toBeInTheDocument();
  });

  it("renders user message on the right", () => {
    const messages: Message[] = [
      { id: "1", role: "user", content: "Hello world", timestamp: 0 },
    ];
    render(<ChatPanel {...defaultProps} messages={messages} />);
    expect(screen.getByText("Hello world")).toBeInTheDocument();
  });

  it("renders persona label above assistant bubble", () => {
    const messages: Message[] = [
      { id: "2", role: "past", content: "I am the past.", timestamp: 0 },
    ];
    render(<ChatPanel {...defaultProps} messages={messages} />);
    expect(screen.getByText(/Past You · 2025-08-15/)).toBeInTheDocument();
  });

  it("shows fork banner when fork is not reality", () => {
    render(<ChatPanel {...defaultProps} selectedFork="zoho" />);
    expect(screen.getByText(/Fork active: Stay at Zoho/)).toBeInTheDocument();
  });

  it("calls onClearFork when × is clicked", () => {
    const onClearFork = jest.fn();
    render(
      <ChatPanel {...defaultProps} selectedFork="zoho" onClearFork={onClearFork} />
    );
    fireEvent.click(screen.getByText("×"));
    expect(onClearFork).toHaveBeenCalled();
  });

  it("calls onPersonaChange with 'future' when Future You button clicked", () => {
    const onPersonaChange = jest.fn();
    render(<ChatPanel {...defaultProps} onPersonaChange={onPersonaChange} />);
    fireEvent.click(screen.getByText("Future You"));
    expect(onPersonaChange).toHaveBeenCalledWith("future");
  });
});
```

- [ ] **Step 2: Run to verify fail**

```bash
npm test -- __tests__/ChatPanel.test.tsx
```

Expected: FAIL — `Cannot find module '@/components/ChatPanel'`

- [ ] **Step 3: Create `components/ChatPanel.tsx`**

```tsx
"use client";

import React, { useRef, useEffect } from "react";
import { RefreshCw } from "lucide-react";
import type { Message, Persona, Fork } from "@/lib/types";

const FORK_LABELS: Record<string, string> = {
  zoho: "Stay at Zoho",
  startup: "Join Agent Startup",
};

interface ChatPanelProps {
  messages: Message[];
  isLoading: boolean;
  persona: Persona;
  cutoffDateStr: string;
  selectedFork: Fork;
  onPersonaChange: (p: Persona) => void;
  onClearFork: () => void;
}

export default function ChatPanel({
  messages,
  isLoading,
  persona,
  cutoffDateStr,
  selectedFork,
  onPersonaChange,
  onClearFork,
}: ChatPanelProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="h-full bg-white border border-[#E5E5E5] rounded-2xl flex flex-col overflow-hidden animate-fade-in">
      {/* Panel top bar */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-[#E5E5E5] flex-shrink-0">
        <span className="text-[10px] font-medium text-[#737373] uppercase tracking-wider">
          {persona === "past" ? `Past You · ${cutoffDateStr}` : "Future You"}
        </span>
        <div className="flex items-center gap-1">
          <button
            onClick={() => onPersonaChange("past")}
            className={`px-2 py-1 text-[11px] rounded transition-colors duration-150 ${
              persona === "past"
                ? "text-[#171717] font-semibold"
                : "text-[#737373] hover:text-[#171717]"
            }`}
          >
            Past You
          </button>
          <span className="text-[#E5E5E5] select-none">|</span>
          <button
            onClick={() => onPersonaChange("future")}
            className={`px-2 py-1 text-[11px] rounded transition-colors duration-150 ${
              persona === "future"
                ? "text-[#171717] font-semibold"
                : "text-[#737373] hover:text-[#171717]"
            }`}
          >
            Future You
          </button>
        </div>
      </div>

      {/* Fork banner */}
      {selectedFork !== "reality" && (
        <div className="flex items-center justify-between px-5 py-2 bg-[#F5F5F5] border-b border-[#E5E5E5] flex-shrink-0">
          <span className="text-[11px] text-[#737373]">
            Fork active: {FORK_LABELS[selectedFork]}
          </span>
          <button
            onClick={onClearFork}
            className="text-[13px] text-[#737373] hover:text-[#171717] leading-none transition-colors duration-150"
          >
            ×
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-5 py-5">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center gap-3">
            <div className="w-8 h-8 rounded-full border border-[#E5E5E5] bg-[#F5F5F5] flex items-center justify-center text-[13px] text-[#737373] font-medium select-none">
              {persona === "past" ? "P" : "F"}
            </div>
            <p className="text-[13px] text-[#737373]">
              Adjust the timeline and ask anything.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === "user" ? "items-end ml-auto" : "items-start mr-auto"
                } max-w-[80%]`}
              >
                {msg.role !== "user" && (
                  <span className="text-[10px] text-[#737373] mb-1">
                    {msg.role === "past"
                      ? `Past You · ${cutoffDateStr}`
                      : "Future You"}
                  </span>
                )}
                <div
                  className={`px-4 py-3 rounded-xl text-[13px] leading-relaxed whitespace-pre-wrap ${
                    msg.role === "user"
                      ? "bg-white border border-[#E5E5E5] text-[#171717]"
                      : "bg-[#F5F5F5] text-[#171717]"
                  }`}
                >
                  {msg.content || (
                    <span className="flex items-center gap-2 text-[#737373]">
                      <span className="dot-1 inline-block">●</span>
                      <span className="dot-2 inline-block">●</span>
                      <span className="dot-3 inline-block">●</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests — expect pass**

```bash
npm test -- __tests__/ChatPanel.test.tsx
```

Expected: `PASS __tests__/ChatPanel.test.tsx` (6 tests).

- [ ] **Step 5: Verify build**

```bash
npm run build
```

Expected: Compiles successfully.

- [ ] **Step 6: Commit**

```bash
git add components/ChatPanel.tsx __tests__/ChatPanel.test.tsx
git commit -m "feat: add ChatPanel component with persona toggle and fork banner"
```

---

## Task 4: InputBar

**Files:**
- Create: `components/InputBar.tsx`
- Create: `__tests__/InputBar.test.tsx`

**Interfaces:**
- Consumes: `Persona` from `@/lib/types`
- Produces: `InputBar` default export — props:
  ```ts
  {
    value: string;
    onChange: (v: string) => void;
    onSend: () => void;
    isLoading: boolean;
    persona: Persona;
    onOpenCommandPalette: () => void;
  }
  ```

- [ ] **Step 1: Write failing test**

Create `__tests__/InputBar.test.tsx`:

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import InputBar from "@/components/InputBar";

const defaultProps = {
  value: "",
  onChange: jest.fn(),
  onSend: jest.fn(),
  isLoading: false,
  persona: "past" as const,
  onOpenCommandPalette: jest.fn(),
};

describe("InputBar", () => {
  it("renders placeholder for past persona", () => {
    render(<InputBar {...defaultProps} persona="past" />);
    expect(
      screen.getByPlaceholderText("Ask your past self...")
    ).toBeInTheDocument();
  });

  it("renders placeholder for future persona", () => {
    render(<InputBar {...defaultProps} persona="future" />);
    expect(
      screen.getByPlaceholderText("Ask your future self...")
    ).toBeInTheDocument();
  });

  it("send button is disabled when value is empty", () => {
    render(<InputBar {...defaultProps} value="" />);
    const buttons = screen.getAllByRole("button");
    const sendButton = buttons[buttons.length - 1];
    expect(sendButton).toBeDisabled();
  });

  it("send button is enabled when value is non-empty", () => {
    render(<InputBar {...defaultProps} value="Hello" />);
    const buttons = screen.getAllByRole("button");
    const sendButton = buttons[buttons.length - 1];
    expect(sendButton).not.toBeDisabled();
  });

  it("calls onOpenCommandPalette when + button is clicked", () => {
    const onOpenCommandPalette = jest.fn();
    render(
      <InputBar {...defaultProps} onOpenCommandPalette={onOpenCommandPalette} />
    );
    fireEvent.click(screen.getByTitle("Open command palette"));
    expect(onOpenCommandPalette).toHaveBeenCalled();
  });

  it("calls onSend when Enter is pressed", () => {
    const onSend = jest.fn();
    render(<InputBar {...defaultProps} value="Hello" onSend={onSend} />);
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(onSend).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run to verify fail**

```bash
npm test -- __tests__/InputBar.test.tsx
```

Expected: FAIL — `Cannot find module '@/components/InputBar'`

- [ ] **Step 3: Create `components/InputBar.tsx`**

```tsx
"use client";

import React from "react";
import { Plus, ArrowUp } from "lucide-react";
import type { Persona } from "@/lib/types";

interface InputBarProps {
  value: string;
  onChange: (v: string) => void;
  onSend: () => void;
  isLoading: boolean;
  persona: Persona;
  onOpenCommandPalette: () => void;
}

export default function InputBar({
  value,
  onChange,
  onSend,
  isLoading,
  persona,
  onOpenCommandPalette,
}: InputBarProps) {
  const placeholder =
    persona === "past" ? "Ask your past self..." : "Ask your future self...";

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const isDisabled = !value.trim() || isLoading;

  return (
    <div className="fixed bottom-0 left-0 right-0 pb-6 pt-3 px-4">
      <div className="max-w-[640px] mx-auto flex items-center gap-2">
        {/* + button */}
        <button
          onClick={onOpenCommandPalette}
          title="Open command palette"
          className="w-9 h-9 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-[#737373] hover:bg-[#F5F5F5] transition-colors duration-150 flex-shrink-0"
        >
          <Plus size={18} />
        </button>

        {/* Text input */}
        <input
          type="text"
          data-gramm="false"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isLoading}
          placeholder={placeholder}
          className="flex-1 bg-white border border-[#E5E5E5] rounded-full px-5 py-3 text-[13px] text-[#171717] placeholder:text-[#A3A3A3] outline-none focus:border-[#171717] transition-colors duration-150 disabled:opacity-50"
        />

        {/* Send button */}
        <button
          onClick={onSend}
          disabled={isDisabled}
          className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-colors duration-150 ${
            isDisabled ? "bg-[#E5E5E5]" : "bg-[#171717]"
          }`}
        >
          <ArrowUp
            size={16}
            className={isDisabled ? "text-[#A3A3A3]" : "text-white"}
          />
        </button>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests — expect pass**

```bash
npm test -- __tests__/InputBar.test.tsx
```

Expected: `PASS __tests__/InputBar.test.tsx` (6 tests).

- [ ] **Step 5: Commit**

```bash
git add components/InputBar.tsx __tests__/InputBar.test.tsx
git commit -m "feat: add InputBar component with persona-aware placeholder"
```

---

## Task 5: CommandPalette

**Files:**
- Create: `components/CommandPalette.tsx`
- Create: `__tests__/CommandPalette.test.tsx`

**Interfaces:**
- Consumes: `TIMELINE_MARKERS` from `@/components/TimelineDropdown`; `ActiveMode`, `Persona`, `Fork` from `@/lib/types`
- Produces: `CommandPalette` default export — props:
  ```ts
  {
    activeMode: ActiveMode;
    cutoffTimestamp: number;
    persona: Persona;
    selectedFork: Fork;
    isSeedingDatabase: boolean;
    onClose: () => void;
    onSelectMode: (mode: ActiveMode) => void;
    onSelectTimeline: (timestamp: number, dateStr: string) => void;
    onSelectPersona: (p: Persona) => void;
    onSelectFork: (fork: Fork) => void;
    onSeedDatabase: () => void;
  }
  ```

- [ ] **Step 1: Write failing test**

Create `__tests__/CommandPalette.test.tsx`:

```tsx
import { render, screen, fireEvent } from "@testing-library/react";
import CommandPalette from "@/components/CommandPalette";
import { TIMELINE_MARKERS } from "@/components/TimelineDropdown";

const defaultProps = {
  activeMode: "chat" as const,
  cutoffTimestamp: TIMELINE_MARKERS[1].timestamp,
  persona: "past" as const,
  selectedFork: "reality" as const,
  isSeedingDatabase: false,
  onClose: jest.fn(),
  onSelectMode: jest.fn(),
  onSelectTimeline: jest.fn(),
  onSelectPersona: jest.fn(),
  onSelectFork: jest.fn(),
  onSeedDatabase: jest.fn(),
};

describe("CommandPalette", () => {
  it("renders all 5 mode rows by default", () => {
    render(<CommandPalette {...defaultProps} />);
    expect(screen.getByText("Timeline Debate")).toBeInTheDocument();
    expect(screen.getByText("Multi-Agent Panel")).toBeInTheDocument();
    expect(screen.getByText("Decision Replay")).toBeInTheDocument();
    expect(screen.getByText("Git Terminal")).toBeInTheDocument();
    expect(screen.getByText("Idea Space")).toBeInTheDocument();
  });

  it("filters modes by search query", () => {
    render(<CommandPalette {...defaultProps} />);
    const input = screen.getByPlaceholderText("Search or jump to...");
    fireEvent.change(input, { target: { value: "debate" } });
    expect(screen.getByText("Timeline Debate")).toBeInTheDocument();
    expect(screen.queryByText("Multi-Agent Panel")).not.toBeInTheDocument();
  });

  it("filters timeline markers by search query", () => {
    render(<CommandPalette {...defaultProps} />);
    fireEvent.change(screen.getByPlaceholderText("Search or jump to..."), {
      target: { value: "automl" },
    });
    expect(screen.getByText("SLU AutoML & ATS Resume Roasts")).toBeInTheDocument();
    expect(screen.queryByText("SLU Coursework & BitTorrent Simulator")).not.toBeInTheDocument();
  });

  it("calls onSelectMode when a mode row is clicked", () => {
    const onSelectMode = jest.fn();
    render(<CommandPalette {...defaultProps} onSelectMode={onSelectMode} />);
    fireEvent.click(screen.getByText("Git Terminal"));
    expect(onSelectMode).toHaveBeenCalledWith("terminal");
  });

  it("calls onClose when backdrop is clicked", () => {
    const onClose = jest.fn();
    const { container } = render(
      <CommandPalette {...defaultProps} onClose={onClose} />
    );
    fireEvent.click(container.firstChild as HTMLElement);
    expect(onClose).toHaveBeenCalled();
  });

  it("closes on Escape key", () => {
    const onClose = jest.fn();
    render(<CommandPalette {...defaultProps} onClose={onClose} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run to verify fail**

```bash
npm test -- __tests__/CommandPalette.test.tsx
```

Expected: FAIL — `Cannot find module '@/components/CommandPalette'`

- [ ] **Step 3: Create `components/CommandPalette.tsx`**

```tsx
"use client";

import React, { useState, useEffect, useRef } from "react";
import { TIMELINE_MARKERS } from "@/components/TimelineDropdown";
import type { ActiveMode, Persona, Fork } from "@/lib/types";
import { RefreshCw } from "lucide-react";

const MODES: {
  id: ActiveMode;
  icon: string;
  label: string;
  description: string;
}[] = [
  { id: "debate", icon: "↔", label: "Timeline Debate", description: "Start a past vs. future debate" },
  { id: "agents", icon: "⬡", label: "Multi-Agent Panel", description: "Consult 4 expert advisors" },
  { id: "decisions", icon: "▶", label: "Decision Replay", description: "Walk through a key decision" },
  { id: "terminal", icon: ">_", label: "Git Terminal", description: "Identity CLI commands" },
  { id: "embedding", icon: "◎", label: "Idea Space", description: "t-SNE embedding drift map" },
];

const FORK_OPTIONS: { id: Fork; label: string }[] = [
  { id: "reality", label: "Reality (Default)" },
  { id: "zoho", label: "Stay at Zoho" },
  { id: "startup", label: "Join Agent Startup" },
];

interface CommandPaletteProps {
  activeMode: ActiveMode;
  cutoffTimestamp: number;
  persona: Persona;
  selectedFork: Fork;
  isSeedingDatabase: boolean;
  onClose: () => void;
  onSelectMode: (mode: ActiveMode) => void;
  onSelectTimeline: (timestamp: number, dateStr: string) => void;
  onSelectPersona: (p: Persona) => void;
  onSelectFork: (fork: Fork) => void;
  onSeedDatabase: () => void;
}

function SectionHeader({ label }: { label: string }) {
  return (
    <div className="px-4 pt-3 pb-1 text-[10px] font-semibold text-[#737373] uppercase tracking-wider select-none">
      {label}
    </div>
  );
}

function Row({
  icon,
  label,
  description,
  onClick,
  isActive,
}: {
  icon: string;
  label: string;
  description?: string;
  onClick: () => void;
  isActive?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#F5F5F5] transition-colors duration-150 text-left"
    >
      <span className="text-[13px] w-5 text-center text-[#737373] flex-shrink-0 font-mono">
        {icon}
      </span>
      <div className="flex-1 min-w-0 flex items-baseline gap-2">
        <span className="text-[13px] text-[#171717]">{label}</span>
        {description && (
          <span className="text-[11px] text-[#737373] truncate">{description}</span>
        )}
      </div>
      {isActive && (
        <span className="text-[11px] text-[#171717] flex-shrink-0">◉</span>
      )}
    </button>
  );
}

export default function CommandPalette({
  activeMode,
  cutoffTimestamp,
  persona,
  selectedFork,
  isSeedingDatabase,
  onClose,
  onSelectMode,
  onSelectTimeline,
  onSelectPersona,
  onSelectFork,
  onSeedDatabase,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [onClose]);

  const q = query.toLowerCase();

  const filteredModes = MODES.filter(
    (m) =>
      m.label.toLowerCase().includes(q) ||
      m.description.toLowerCase().includes(q)
  );
  const filteredTimeline = TIMELINE_MARKERS.filter(
    (m) =>
      m.label.toLowerCase().includes(q) ||
      m.text.toLowerCase().includes(q)
  );
  const showActions =
    q === "" ||
    "seed database".includes(q) ||
    "switch persona".includes(q) ||
    "past you".includes(q) ||
    "future you".includes(q);
  const showForks =
    q === "" ||
    "fork".includes(q) ||
    FORK_OPTIONS.some((f) => f.label.toLowerCase().includes(q));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-center pt-[20vh] bg-black/25 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-[480px] h-fit bg-white border border-[#E5E5E5] rounded-2xl shadow-[0_24px_48px_rgba(0,0,0,0.08)] overflow-hidden animate-slide-down"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search */}
        <div className="border-b border-[#E5E5E5]">
          <input
            ref={inputRef}
            type="text"
            data-gramm="false"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search or jump to..."
            className="w-full px-4 py-3.5 text-[13px] text-[#171717] placeholder:text-[#A3A3A3] outline-none bg-white"
          />
        </div>

        <div className="max-h-[400px] overflow-y-auto pb-2">
          {/* Modes */}
          {filteredModes.length > 0 && (
            <>
              <SectionHeader label="Modes" />
              {filteredModes.map((mode) => (
                <Row
                  key={mode.id}
                  icon={mode.icon}
                  label={mode.label}
                  description={mode.description}
                  onClick={() => onSelectMode(mode.id)}
                  isActive={activeMode === mode.id}
                />
              ))}
            </>
          )}

          {/* Timeline */}
          {filteredTimeline.length > 0 && (
            <>
              <SectionHeader label="Timeline" />
              {filteredTimeline.map((marker) => (
                <Row
                  key={marker.label}
                  icon={cutoffTimestamp === marker.timestamp ? "●" : "○"}
                  label={marker.label}
                  description={marker.text}
                  onClick={() =>
                    onSelectTimeline(marker.timestamp, marker.dateStr)
                  }
                  isActive={cutoffTimestamp === marker.timestamp}
                />
              ))}
            </>
          )}

          {/* Actions */}
          {showActions && (
            <>
              <SectionHeader label="Actions" />
              <Row
                icon={isSeedingDatabase ? "↻" : "⟳"}
                label={
                  isSeedingDatabase ? "Seeding..." : "Seed Database Logs"
                }
                onClick={onSeedDatabase}
              />
              <Row
                icon="⊕"
                label={`Switch to ${
                  persona === "past" ? "Future You" : "Past You"
                }`}
                onClick={() =>
                  onSelectPersona(persona === "past" ? "future" : "past")
                }
              />
            </>
          )}

          {/* Timeline Fork */}
          {showForks && (
            <>
              <SectionHeader label="Timeline Fork" />
              {FORK_OPTIONS.map((fork) => (
                <Row
                  key={fork.id}
                  icon="⤷"
                  label={fork.label}
                  onClick={() => onSelectFork(fork.id)}
                  isActive={selectedFork === fork.id}
                />
              ))}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Run tests — expect pass**

```bash
npm test -- __tests__/CommandPalette.test.tsx
```

Expected: `PASS __tests__/CommandPalette.test.tsx` (6 tests).

- [ ] **Step 5: Verify build**

```bash
npm run build
```

Expected: Compiles successfully.

- [ ] **Step 6: Commit**

```bash
git add components/CommandPalette.tsx __tests__/CommandPalette.test.tsx
git commit -m "feat: add CommandPalette with search filtering and all action groups"
```

---

## Task 6: All Five Mode Panels

**Files:**
- Create: `components/modes/DebatePanel.tsx`
- Create: `components/modes/AgentsPanel.tsx`
- Create: `components/modes/DecisionsPanel.tsx`
- Create: `components/modes/TerminalPanel.tsx`
- Create: `components/modes/EmbeddingPanel.tsx`

**Interfaces:**
- All panels: white card container with `h-full bg-white border border-[#E5E5E5] rounded-2xl flex flex-col overflow-hidden animate-fade-in`
- `DebatePanel` props: `{ cutoffTimestamp: number; cutoffDateStr: string }`
- `AgentsPanel` props: `{ cutoffTimestamp: number; cutoffDateStr: string }`
- `DecisionsPanel` props: none
- `TerminalPanel` props: none
- `EmbeddingPanel` props: none

- [ ] **Step 1: Create `components/modes/DebatePanel.tsx`**

```tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import { RefreshCw, Users } from "lucide-react";

interface DebatePanelProps {
  cutoffTimestamp: number;
  cutoffDateStr: string;
}

export default function DebatePanel({
  cutoffTimestamp,
  cutoffDateStr,
}: DebatePanelProps) {
  const [prompt, setPrompt] = useState("");
  const [pastText, setPastText] = useState("");
  const [futureText, setFutureText] = useState("");
  const [isDebating, setIsDebating] = useState(false);
  const [speaker, setSpeaker] = useState<"past" | "future" | null>(null);
  const pastRef = useRef<HTMLDivElement>(null);
  const futureRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    pastRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [pastText]);

  useEffect(() => {
    futureRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [futureText]);

  const runStream = async (
    messages: { role: string; content: string }[],
    persona: "past" | "future",
    onChunk: (chunk: string) => void
  ) => {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, persona, cutoffTimestamp, cutoffDateStr }),
    });
    if (!response.ok) throw new Error("API error");
    const reader = response.body?.getReader();
    const decoder = new TextDecoder();
    if (!reader) return;
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      onChunk(decoder.decode(value, { stream: true }));
    }
  };

  const handleDebate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isDebating) return;
    setIsDebating(true);
    setPastText("");
    setFutureText("");

    setSpeaker("past");
    let accPast = "";
    try {
      await runStream(
        [{ role: "user", content: `Debate topic: ${prompt}. State your position.` }],
        "past",
        (chunk) => {
          accPast += chunk;
          setPastText((prev) => prev + chunk);
        }
      );
    } catch {}

    setSpeaker("future");
    try {
      await runStream(
        [
          {
            role: "user",
            content: `Debate topic: ${prompt}. Your past self stated: "${accPast}". Provide your rebuttal based on what actually occurred.`,
          },
        ],
        "future",
        (chunk) => setFutureText((prev) => prev + chunk)
      );
    } catch {}

    setSpeaker(null);
    setIsDebating(false);
  };

  return (
    <div className="h-full bg-white border border-[#E5E5E5] rounded-2xl flex flex-col overflow-hidden animate-fade-in">
      <div className="flex-1 grid grid-cols-2 divide-x divide-[#E5E5E5] min-h-0 overflow-hidden">
        {/* Past */}
        <div className="flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-[#E5E5E5] flex-shrink-0">
            <span className="text-[11px] font-semibold text-[#171717]">
              Past You · {cutoffDateStr}
            </span>
            {speaker === "past" && (
              <RefreshCw size={11} className="animate-spin text-[#737373]" />
            )}
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {!pastText ? (
              <p className="text-[12px] text-[#737373] italic">
                {isDebating ? "Thinking..." : "Awaiting prompt..."}
              </p>
            ) : (
              <>
                <p className="text-[13px] text-[#171717] leading-relaxed whitespace-pre-wrap">
                  {pastText}
                </p>
                <div ref={pastRef} />
              </>
            )}
          </div>
        </div>

        {/* Future */}
        <div className="flex flex-col overflow-hidden">
          <div className="flex items-center justify-between px-5 py-3 border-b border-[#E5E5E5] flex-shrink-0">
            <span className="text-[11px] font-semibold text-[#171717]">
              Future You
            </span>
            {speaker === "future" && (
              <RefreshCw size={11} className="animate-spin text-[#737373]" />
            )}
          </div>
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {!futureText ? (
              <p className="text-[12px] text-[#737373] italic">
                {isDebating && speaker === "future"
                  ? "Thinking..."
                  : "Awaiting debate..."}
              </p>
            ) : (
              <>
                <p className="text-[13px] text-[#171717] leading-relaxed whitespace-pre-wrap">
                  {futureText}
                </p>
                <div ref={futureRef} />
              </>
            )}
          </div>
        </div>
      </div>

      <form
        onSubmit={handleDebate}
        className="flex gap-2 px-5 py-4 border-t border-[#E5E5E5] flex-shrink-0"
      >
        <input
          type="text"
          data-gramm="false"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          disabled={isDebating}
          placeholder="Debate topic (e.g., career risk vs stability)..."
          className="flex-1 bg-[#F5F5F5] border border-[#E5E5E5] rounded-full px-4 py-2.5 text-[13px] text-[#171717] outline-none focus:border-[#171717] disabled:opacity-50 transition-colors duration-150"
        />
        <button
          type="submit"
          disabled={isDebating || !prompt.trim()}
          className="px-5 py-2.5 bg-[#171717] text-white text-[11px] font-medium rounded-full hover:bg-[#262626] disabled:opacity-40 transition-colors duration-150 flex items-center gap-1.5 flex-shrink-0"
        >
          <Users size={11} />
          Debate
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 2: Create `components/modes/AgentsPanel.tsx`**

```tsx
"use client";

import React, { useState } from "react";
import { RefreshCw, Sparkles } from "lucide-react";

interface AgentsPanelProps {
  cutoffTimestamp: number;
  cutoffDateStr: string;
}

const AGENTS = [
  { key: "engineer", role: "Engineer", colorClass: "border-amber-200 bg-amber-50/30" },
  { key: "founder", role: "Founder", colorClass: "border-rose-200 bg-rose-50/30" },
  { key: "investor", role: "Investor", colorClass: "border-indigo-200 bg-indigo-50/30" },
  { key: "designer", role: "Designer", colorClass: "border-emerald-200 bg-emerald-50/30" },
];

export default function AgentsPanel({
  cutoffTimestamp,
  cutoffDateStr,
}: AgentsPanelProps) {
  const [query, setQuery] = useState("");
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [evals, setEvals] = useState<Record<string, string> | null>(null);

  const handleConsult = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isEvaluating) return;
    setIsEvaluating(true);
    setEvals(null);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              content: `You are a panel of four expert advisors evaluating this query: "${query}". Format your output strictly as a JSON object with exactly these keys: 'engineer', 'founder', 'investor', 'designer'. Do not include markdown backticks.`,
            },
          ],
          persona: "future",
          cutoffTimestamp,
          cutoffDateStr,
        }),
      });
      if (!response.ok) throw new Error("API failed");
      const text = await response.text();
      const clean = text.replace(/```json/g, "").replace(/```/g, "").trim();
      setEvals(JSON.parse(clean));
    } catch {
      setEvals({
        engineer:
          "Needs structured local system databases, Neon SQL branches, and cyclic agent state validation flows.",
        founder:
          "Huge market fit in conversational memory space; start with a minimal local CLI.",
        investor:
          "Low operational cost (local execution), high leverage via open source templates.",
        designer:
          "Use Inter typography, resizable panels, and slide drawers. No emojis.",
      });
    } finally {
      setIsEvaluating(false);
    }
  };

  return (
    <div className="h-full bg-white border border-[#E5E5E5] rounded-2xl flex flex-col overflow-hidden animate-fade-in">
      <div className="px-5 py-3 border-b border-[#E5E5E5] flex-shrink-0">
        <span className="text-[11px] font-semibold text-[#171717] uppercase tracking-wider">
          Multi-Agent Evaluation
        </span>
      </div>

      <div className="flex-1 overflow-y-auto px-5 py-5 min-h-0">
        {evals ? (
          <div className="grid grid-cols-2 gap-4">
            {AGENTS.map((agent) => (
              <div
                key={agent.key}
                className={`p-4 rounded-xl border ${agent.colorClass}`}
              >
                <div className="text-[10px] font-bold uppercase tracking-wider text-[#737373] mb-2 pb-1.5 border-b border-black/5">
                  {agent.role}
                </div>
                <p className="text-[12px] text-[#171717] leading-relaxed">
                  {evals[agent.key]}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-3">
            {isEvaluating ? (
              <div className="flex items-center gap-2 text-[12px] text-[#737373]">
                <RefreshCw size={13} className="animate-spin" />
                Running evaluations...
              </div>
            ) : (
              <>
                <Sparkles size={20} className="text-[#D4D4D4]" />
                <p className="text-[12px] text-[#737373] text-center">
                  Enter an idea or career step to consult your advisor agents.
                </p>
              </>
            )}
          </div>
        )}
      </div>

      <form
        onSubmit={handleConsult}
        className="flex gap-2 px-5 py-4 border-t border-[#E5E5E5] flex-shrink-0"
      >
        <input
          type="text"
          data-gramm="false"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={isEvaluating}
          placeholder="Should I launch Entropy.me as open-source?"
          className="flex-1 bg-[#F5F5F5] border border-[#E5E5E5] rounded-full px-4 py-2.5 text-[13px] text-[#171717] outline-none focus:border-[#171717] disabled:opacity-50 transition-colors duration-150"
        />
        <button
          type="submit"
          disabled={isEvaluating || !query.trim()}
          className="px-5 py-2.5 bg-[#171717] text-white text-[11px] font-medium rounded-full hover:bg-[#262626] disabled:opacity-40 transition-colors duration-150 flex-shrink-0"
        >
          Evaluate
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 3: Create `components/modes/DecisionsPanel.tsx`**

```tsx
"use client";

import React, { useState } from "react";

const DECISIONS: Record<
  string,
  {
    title: string;
    date: string;
    before: string;
    people: string;
    pros: string;
    cons: string;
    outcome: string;
    rating: string;
  }
> = {
  dec_move_us: {
    title: "Move to the US for MS in AI",
    date: "2025-03-10",
    before:
      "Felt bounded inside routine Java API cycles at Zoho; wanted to study deep learning from core research papers.",
    people: "Family, Zoho mentors",
    pros: "Relocates to major AI research hubs, establishes university connections.",
    cons: "Extremely high financial overhead, immigration visa limitations.",
    outcome:
      "Relocated to St. Louis, joined SLU CS department, pivoted to AutoML constraints.",
    rating: "5/5 — Perfect catalyst",
  },
  dec_ml_pivot: {
    title: "Pivot to Applied Machine Learning",
    date: "2025-08-15",
    before:
      "Working as a standard Zoho developer; noticed client conversions increasingly requested search-assisted models.",
    people: "Zoho consulting leads",
    pros: "Build early knowledge of vector logic, database search indices, and SEO layouts.",
    cons: "Discarding structural Java comfort zone.",
    outcome:
      "Began consulting on complex search adjustments, improving Etsy conversion metrics.",
    rating: "4/5 — Essential shift",
  },
  dec_serverless: {
    title: "Build SamCars on Neon Serverless",
    date: "2025-11-12",
    before:
      "Designing inventory databases for TaraHub; debated AWS RDS vs Neon scaling.",
    people: "TaraHub dev team",
    pros: "Auto-scales to zero cost during idles, instantly branches schema migrations.",
    cons: "Cold start latency issues initially triggered customer timeouts.",
    outcome:
      "Set up pooled connections, stabilized Stripe checkouts, successfully deployed beta.",
    rating: "4/5 — Pragmatic pick",
  },
  dec_resume_roast: {
    title: "Re-engineer Resume for ATS",
    date: "2026-02-22",
    before:
      "Suffering from high initial rejections because F1-OPT timeline formats were flagged.",
    people: "SLU career advisors, Discord roasters",
    pros: "Bypasses automated document parsers, converts text to quantitative metrics.",
    cons: "Standardizes layout, making it visually dry.",
    outcome: "Passed ATS scanner filters at 4 major software firms.",
    rating: "5/5 — Practical necessity",
  },
  dec_build_echo: {
    title: "Build Agent Echo with LangGraph",
    date: "2026-06-18",
    before:
      "Frustrated with stateless LangChain routing; wanted to model multi-turn cyclic logic.",
    people: "AI community developers",
    pros: "Complete control over cyclic graph state, state memory variables, and tools.",
    cons: "Extremely fast-changing library versions breaking files daily.",
    outcome: "Completed functional tool-calling cache prototype.",
    rating: "5/5 — Technical peak",
  },
  dec_entropy_launch: {
    title: "Launch Entropy.me Dashboard",
    date: "2026-07-10",
    before:
      "Struggling to showcase multi-dimensional AI journey nodes on a standard static portfolio.",
    people: "Antigravity pairing agents",
    pros: "Stark visual style, custom SVG rendering, interactive CLI terminal.",
    cons: "Difficult integration with local port proxies.",
    outcome:
      "Shipped executable living identity graph connected to local Supermemory database.",
    rating: "5/5 — Shipped product",
  },
};

export default function DecisionsPanel() {
  const [selectedId, setSelectedId] = useState("dec_move_us");
  const dec = DECISIONS[selectedId];

  return (
    <div className="h-full bg-white border border-[#E5E5E5] rounded-2xl flex overflow-hidden animate-fade-in">
      {/* Left list */}
      <div className="w-[200px] flex-shrink-0 border-r border-[#E5E5E5] overflow-y-auto py-2">
        {Object.entries(DECISIONS).map(([id, d]) => (
          <button
            key={id}
            onClick={() => setSelectedId(id)}
            className={`w-full text-left px-4 py-3 transition-colors duration-150 ${
              selectedId === id
                ? "bg-[#171717] text-white"
                : "text-[#737373] hover:bg-[#F5F5F5] hover:text-[#171717]"
            }`}
          >
            <div
              className={`text-[9px] mb-0.5 ${
                selectedId === id ? "text-white/50" : "text-[#A3A3A3]"
              }`}
            >
              {d.date}
            </div>
            <div className="text-[11px] font-medium leading-snug">{d.title}</div>
          </button>
        ))}
      </div>

      {/* Right detail */}
      <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
        <div>
          <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
            Decision
          </div>
          <h3 className="text-[14px] font-semibold text-[#171717]">{dec.title}</h3>
        </div>

        <div>
          <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
            Context
          </div>
          <p className="text-[13px] text-[#737373] italic leading-relaxed">
            "{dec.before}"
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 bg-[#F5F5F5] rounded-xl p-4">
          <div>
            <div className="text-[10px] text-emerald-700 uppercase tracking-wider mb-1">
              Pros
            </div>
            <p className="text-[12px] text-emerald-800 leading-relaxed">{dec.pros}</p>
          </div>
          <div>
            <div className="text-[10px] text-rose-700 uppercase tracking-wider mb-1">
              Cons
            </div>
            <p className="text-[12px] text-rose-800 leading-relaxed">{dec.cons}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
              Consulted
            </div>
            <p className="text-[12px] text-[#171717] font-mono">{dec.people}</p>
          </div>
          <div>
            <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
              Rating
            </div>
            <p className="text-[12px] font-semibold text-[#171717]">{dec.rating}</p>
          </div>
        </div>

        <div>
          <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
            Outcome
          </div>
          <p className="text-[11px] text-[#171717] bg-[#F5F5F5] rounded-xl p-4 leading-relaxed font-mono">
            {dec.outcome}
          </p>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Create `components/modes/TerminalPanel.tsx`**

```tsx
"use client";

import React, { useState, useRef, useEffect } from "react";

const INITIAL_LOGS = [
  "Entropy Identity CLI v1.0.0 (Grounded)",
  "Type 'help' to list available Git-for-Identity commands.",
  "",
];

export default function TerminalPanel() {
  const [logs, setLogs] = useState<string[]>(INITIAL_LOGS);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [logs]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cmd = input.trim();
    if (!cmd) return;

    const newLogs = [...logs, `entropy > ${cmd}`];
    const args = cmd.split(" ");
    const primary = args[0].toLowerCase();

    if (primary === "help") {
      newLogs.push(
        "Available commands:",
        "  diff <date1> <date2>   Diff mindset state changes between dates",
        "  blame <decision_id>    Analyze core influences behind a decision",
        "  branch <name>          Fork timeline to an alternate simulation path",
        "  revert <date_str>      Reset timeline cutoff date dynamically",
        "  clear                  Clear terminal history"
      );
    } else if (primary === "clear") {
      setLogs([]);
      setInput("");
      return;
    } else if (primary === "diff") {
      newLogs.push(
        "diff output: August 2024 -> July 2026",
        "  - Mindset: Risk-averse static Java backend",
        "  + Mindset: Risk-embracing AI Agent systems builder",
        "  =====================================",
        "  Added: 127 memories (AutoML projects, Karpathy neural training logs)",
        "  Removed: 43 rigid beliefs about stability",
        "  Updated: 29 career goals",
        "  New Skills: Transformers, LangGraph, Vector Databases, Context Engineering"
      );
    } else if (primary === "blame") {
      const dec = args[1] || "dec_ml_pivot";
      newLogs.push(
        `blame output for: ${dec}`,
        "  * 70% influence: Stagnation at Zoho Corp (repetitive API tasks, static framework limits)",
        "  * 30% influence: Personal exploration of vector search schemas vs Elasticsearch"
      );
    } else if (primary === "branch") {
      const branchName = args[1] || "stay_at_zoho";
      newLogs.push(
        `Successfully spawned simulation branch: '${branchName}'`,
        "Reasoning engine is now computing alternate predictive futures."
      );
    } else if (primary === "revert") {
      newLogs.push(
        `Reverting active mindset context cutoff to: ${args[1] || "2025-08-15"}`
      );
    } else {
      newLogs.push(
        `Command not recognized: '${primary}'. Type 'help' for options.`
      );
    }

    newLogs.push("");
    setLogs(newLogs);
    setInput("");
  };

  return (
    <div className="h-full bg-white border border-[#E5E5E5] rounded-2xl flex flex-col overflow-hidden animate-fade-in">
      <div className="px-5 py-3 border-b border-[#E5E5E5] flex-shrink-0 bg-white">
        <span className="text-[11px] font-semibold text-[#171717] uppercase tracking-wider">
          Git for Identity CLI
        </span>
      </div>

      <div className="flex-1 bg-[#171717] overflow-y-auto px-5 py-4 font-mono text-[11px] text-emerald-400 min-h-0">
        {logs.map((log, i) => (
          <div key={i} className="whitespace-pre-wrap leading-relaxed">
            {log}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 bg-[#171717] px-5 py-3 border-t border-white/10 flex-shrink-0"
      >
        <span className="font-mono text-[11px] text-emerald-400 select-none flex-shrink-0">
          entropy &gt;
        </span>
        <input
          type="text"
          data-gramm="false"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="diff 2025-03 2026-07 | blame dec_ml_pivot"
          className="flex-1 bg-transparent font-mono text-[11px] text-emerald-400 outline-none placeholder:text-emerald-900"
        />
        <button
          type="submit"
          className="text-[10px] font-mono text-emerald-600 hover:text-emerald-400 transition-colors duration-150 uppercase tracking-wider flex-shrink-0"
        >
          Run
        </button>
      </form>
    </div>
  );
}
```

- [ ] **Step 5: Create `components/modes/EmbeddingPanel.tsx`**

```tsx
"use client";

import React, { useState } from "react";

const POINTS = [
  {
    year: 2022,
    x: 70,
    y: 220,
    label: "Java, APIs, Zoho",
    summary:
      "Focus on distributed systems, Redis caching, Zoho enterprise workflows.",
  },
  {
    year: 2023,
    x: 120,
    y: 170,
    label: "US Relocation, SLU",
    summary:
      "Relocated to US, studied BitTorrent protocol and database schema specs.",
  },
  {
    year: 2024,
    x: 190,
    y: 130,
    label: "AutoML, ATS Roasts",
    summary:
      "Focused on automated hyperparameter tuning and ATS parsing templates.",
  },
  {
    year: 2025,
    x: 260,
    y: 100,
    label: "Medusa, Serverless",
    summary:
      "E-commerce APIs, Stripe integrations, Neon Serverless db branches.",
  },
  {
    year: 2026,
    x: 330,
    y: 60,
    label: "Transformers, Agents",
    summary:
      "Obsession with Karpathy GPT models, cyclic graphs (LangGraph), Entropy.",
  },
];

export default function EmbeddingPanel() {
  const [selectedYear, setSelectedYear] = useState(2026);
  const selected = POINTS.find((p) => p.year === selectedYear)!;

  return (
    <div className="h-full bg-white border border-[#E5E5E5] rounded-2xl flex flex-col overflow-hidden animate-fade-in">
      <div className="px-5 py-3 border-b border-[#E5E5E5] flex-shrink-0">
        <span className="text-[11px] font-semibold text-[#171717] uppercase tracking-wider">
          t-SNE Identity Embedding Drift
        </span>
      </div>

      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* SVG plot */}
        <div className="flex-1 bg-[#FAFAFA] overflow-hidden">
          <svg className="w-full h-full" viewBox="0 0 400 260">
            <path
              d="M 70 220 Q 110 160 190 130 T 330 60"
              fill="none"
              stroke="#E5E5E5"
              strokeWidth={1.5}
              strokeDasharray="4,4"
            />
            {POINTS.map((pt) => {
              const isSel = selectedYear === pt.year;
              return (
                <g
                  key={pt.year}
                  transform={`translate(${pt.x}, ${pt.y})`}
                  className="cursor-pointer select-none"
                  onClick={() => setSelectedYear(pt.year)}
                >
                  <circle
                    r={isSel ? 7 : 5}
                    fill={isSel ? "#171717" : "#FFFFFF"}
                    stroke={isSel ? "#171717" : "#D4D4D4"}
                    strokeWidth={isSel ? 0 : 1.5}
                    style={{ transition: "all 150ms ease" }}
                  />
                  <text
                    y={isSel ? -12 : 16}
                    textAnchor="middle"
                    fill={isSel ? "#171717" : "#A3A3A3"}
                    fontSize={9}
                    fontWeight={isSel ? "700" : "400"}
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    {pt.year}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Detail panel */}
        <div className="w-[220px] flex-shrink-0 border-l border-[#E5E5E5] overflow-y-auto px-5 py-5 space-y-4">
          <div>
            <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
              Year Node
            </div>
            <div className="text-[13px] font-semibold text-[#171717]">
              {selected.year} Snapshot
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
              Coordinates
            </div>
            <div className="text-[11px] font-mono text-[#171717]">
              X: {selected.x} · Y: {selected.y}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
              Cluster
            </div>
            <div className="text-[12px] font-semibold text-indigo-700">
              {selected.label}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
              Details
            </div>
            <p className="text-[12px] text-[#737373] leading-relaxed">
              {selected.summary}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 6: Verify build**

```bash
npm run build
```

Expected: Compiles successfully. Fix any TypeScript errors.

- [ ] **Step 7: Commit**

```bash
git add components/modes/
git commit -m "feat: add all five secondary mode panels (Debate, Agents, Decisions, Terminal, Embedding)"
```

---

## Task 7: Root page.tsx — integration, seed logic, cleanup

**Files:**
- Rewrite: `app/page.tsx`
- Delete: `components/ChatInterface.tsx`
- Delete: `components/GraphView.tsx`
- Delete: `components/Timeline.tsx`

**Interfaces:**
- Consumes: all components from Tasks 2–6
- Produces: complete working app

- [ ] **Step 1: Delete old components**

```bash
rm components/ChatInterface.tsx components/GraphView.tsx components/Timeline.tsx
```

- [ ] **Step 2: Rewrite `app/page.tsx`**

```tsx
"use client";

import React, { useState, useEffect } from "react";
import Header from "@/components/Header";
import TimelineDropdown, {
  TIMELINE_MARKERS,
} from "@/components/TimelineDropdown";
import ChatPanel from "@/components/ChatPanel";
import InputBar from "@/components/InputBar";
import CommandPalette from "@/components/CommandPalette";
import DebatePanel from "@/components/modes/DebatePanel";
import AgentsPanel from "@/components/modes/AgentsPanel";
import DecisionsPanel from "@/components/modes/DecisionsPanel";
import TerminalPanel from "@/components/modes/TerminalPanel";
import EmbeddingPanel from "@/components/modes/EmbeddingPanel";
import type { Message, ActiveMode, Persona, Fork } from "@/lib/types";

const SEED_ENTRIES = [
  {
    dateStr: "2025-03-10",
    timestamp: new Date("2025-03-10").getTime(),
    text: "Working through graduate coursework at Saint Louis University. Wrote a simulator for BitTorrent peer-to-peer protocol simulating trackers, seeds, and client peers. Prepped dealership database specs and schemas.",
    metadata: {
      skills: JSON.stringify([
        { name: "Java Backend", status: "Peak" },
        { name: "BitTorrent Simulation", status: "Peak" },
        { name: "Database Specs", status: "Peak" },
      ]),
      beliefs: JSON.stringify([
        {
          statement: "Risk is dangerous; stay at comfortable established companies.",
          confidence: 0.94,
          createdDate: "2025-03-10",
          updatedDate: "2025-03-10",
        },
      ]),
      decisions: JSON.stringify([
        {
          id: "dec_move_us",
          title: "Move to the US for MS in AI",
          before: "Evaluating Zoho career progression vs US research opportunities.",
          people: "Family, SLU advisors",
          pros: "Expose to top-tier AI systems research, global options",
          cons: "Financial overhead, immigration visa caps",
          outcome: "Successfully relocated to St. Louis, joined SLU computer science.",
          rating: 5,
        },
      ]),
      projects: JSON.stringify([
        {
          name: "BitTorrent Simulator",
          status: "Completed",
          goals: "Full tracker specs and parallel peer chunk exchange",
          failures: "Initial peer tracker connection timeouts",
          predictions: "P2P logic scales nicely for local model weight transfers",
        },
      ]),
      weight: JSON.stringify({ importance: 0.85, emotion: "Excited", impact: "Medium" }),
    },
  },
  {
    dateStr: "2025-08-15",
    timestamp: new Date("2025-08-15").getTime(),
    text: "Pivoting from backend developer at Zoho Corporation towards applied machine learning and agentic systems. Helping on consulting projects including Etsy railway setups, CMS temple pages, and Hyginex conversion/SEO audits.",
    metadata: {
      skills: JSON.stringify([
        { name: "Java Backend", status: "Peak" },
        { name: "Applied ML", status: "Born" },
        { name: "SEO Auditing", status: "Peak" },
      ]),
      beliefs: JSON.stringify([
        {
          statement: "Applied AI will reshape traditional backend architectures.",
          confidence: 0.88,
          createdDate: "2025-08-15",
          updatedDate: "2025-08-15",
        },
      ]),
      decisions: JSON.stringify([
        {
          id: "dec_ml_pivot",
          title: "Pivot to Applied Machine Learning",
          before: "Handling static Java APIs at Zoho; felt the shift to ML coming.",
          people: "Zoho consulting leads",
          pros: "Get in on AI wave early, acquire search/vector insights",
          cons: "Requires discarding years of routine Java framework flow",
          outcome: "Began consulting on complex e-commerce and search-engine index adjustments.",
          rating: 4,
        },
      ]),
      projects: JSON.stringify([
        {
          name: "Zoho ML Consulting",
          status: "Active",
          goals: "Improve search indexing conversions and schema relevancy",
          failures: "Etsy pipeline data mismatches",
          predictions: "Vector-assisted text matching beats baseline ES indexes",
        },
      ]),
      weight: JSON.stringify({ importance: 0.9, emotion: "Determined", impact: "High" }),
    },
  },
  {
    dateStr: "2025-11-12",
    timestamp: new Date("2025-11-12").getTime(),
    text: "Focusing on building high-performance systems. Implementing SamCars (Express, PostgreSQL, Stripe integration) and researching Medusa, Next.js, Neon Serverless setups for TaraHub. Tuning Redis and Elasticsearch.",
    metadata: {
      skills: JSON.stringify([
        { name: "Postgres Tuning", status: "Peak" },
        { name: "Medusa Commerce", status: "Born" },
        { name: "Neon Serverless", status: "Born" },
      ]),
      beliefs: JSON.stringify([
        {
          statement: "Monorepos and serverless relational models are the baseline for rapid execution.",
          confidence: 0.92,
          createdDate: "2025-11-12",
          updatedDate: "2025-11-12",
        },
      ]),
      decisions: JSON.stringify([
        {
          id: "dec_serverless",
          title: "Build SamCars on Neon Serverless",
          before: "Evaluating RDS vs Serverless PostgreSQL instances.",
          people: "TaraHub dev team",
          pros: "Auto-scaling, zero active cost while idling, fast branches",
          cons: "Cold start connection resets initially caused failures",
          outcome: "Integrated custom connection pooling, stabilized Stripe checkouts.",
          rating: 4,
        },
      ]),
      projects: JSON.stringify([
        {
          name: "SamCars",
          status: "Shipped Beta",
          goals: "Relational database spec with full stripe integrations",
          failures: "Connection pooling limits on Neon during test spike",
          predictions: "Local edge routing beats static regional servers",
        },
      ]),
      weight: JSON.stringify({ importance: 0.92, emotion: "Stressed", impact: "High" }),
    },
  },
  {
    dateStr: "2026-02-22",
    timestamp: new Date("2026-02-22").getTime(),
    text: "Deep in Saint Louis University AutoML projects and ethics bias algorithms. Navigating H1B sponsorships and F1-OPT job markets. Iterating resume through multiple ATS roasts, converting plain descriptions into metrics-focused impact bullets.",
    metadata: {
      skills: JSON.stringify([
        { name: "AutoML Specs", status: "Peak" },
        { name: "ATS Optimization", status: "Peak" },
      ]),
      beliefs: JSON.stringify([
        {
          statement: "H1B sponsorships are volatile; building a standalone personal brand is the ultimate insurance.",
          confidence: 0.95,
          createdDate: "2026-02-22",
          updatedDate: "2026-02-22",
        },
      ]),
      decisions: JSON.stringify([
        {
          id: "dec_resume_roast",
          title: "Re-engineer Resume for ATS",
          before: "Getting standard automated rejections; layout was too creative.",
          people: "SLU career advisors, discord roasters",
          pros: "High match score on scanning parses, quantitative impact bullet points",
          cons: "Looks extremely dry and standardized",
          outcome: "Passed first-stage filters at 4 target system engineering companies.",
          rating: 5,
        },
      ]),
      projects: JSON.stringify([
        {
          name: "SLU AutoML Research",
          status: "Active",
          goals: "Build ethical constraint filters inside tuning pipelines",
          failures: "Over-constraint resulted in complete validation drop",
          predictions: "Context constraints will dominate raw parameter tuning",
        },
      ]),
      weight: JSON.stringify({ importance: 0.88, emotion: "Anxious", impact: "Medium" }),
    },
  },
  {
    dateStr: "2026-06-18",
    timestamp: new Date("2026-06-18").getTime(),
    text: "Deeply obsessed with Prompt Engineering, Transformers, and Agentic AI frameworks. Completed Karpathy's Let's Build GPT modules and Attention mechanisms. Building custom prompt evaluations and designing Agent Echo's LangGraph system.",
    metadata: {
      skills: JSON.stringify([
        { name: "Transformers Logic", status: "Peak" },
        { name: "LangGraph Flows", status: "Born" },
      ]),
      beliefs: JSON.stringify([
        {
          statement: "AI agent architectures will replace traditional application page flows.",
          confidence: 0.96,
          createdDate: "2026-06-18",
          updatedDate: "2026-06-18",
        },
        {
          statement: "Risk is the only way to build leverage; comfortable jobs are static.",
          confidence: 0.9,
          createdDate: "2026-06-18",
          updatedDate: "2026-06-18",
        },
      ]),
      decisions: JSON.stringify([
        {
          id: "dec_build_echo",
          title: "Build Agent Echo with LangGraph",
          before: "Evaluating LangChain vs raw state graph execution setups.",
          people: "AI community builders",
          pros: "Complete control of cyclic graph routing, edge validation",
          cons: "Very fast library updates breaking syntax specs weekly",
          outcome: "Deployed state persistence and tool-calling caching nodes.",
          rating: 5,
        },
      ]),
      projects: JSON.stringify([
        {
          name: "Agent Echo",
          status: "Prototype Done",
          goals: "Cyclic conversational agent routing with tools",
          failures: "Infinite state routing loops under unclear prompts",
          predictions: "Local cache validation makes agents fully deterministic",
        },
      ]),
      weight: JSON.stringify({ importance: 0.95, emotion: "Obsessed", impact: "High" }),
    },
  },
  {
    dateStr: "2026-07-10",
    timestamp: new Date("2026-07-10").getTime(),
    text: "Developing original platforms: Agent Echo, Agent Motif, and Entropy.me. Built a personal brand profile featuring dithering braille layouts. Designing conversational memory systems using local vector storage networks.",
    metadata: {
      skills: JSON.stringify([
        { name: "Vector Storage", status: "Peak" },
        { name: "Dither Layouts", status: "Peak" },
        { name: "Context Engineering", status: "Peak" },
      ]),
      beliefs: JSON.stringify([
        {
          statement: "Local first and open source data structures are necessary.",
          confidence: 0.94,
          createdDate: "2026-07-10",
          updatedDate: "2026-07-10",
        },
      ]),
      decisions: JSON.stringify([
        {
          id: "dec_entropy_launch",
          title: "Launch Entropy.me Dashboard",
          before: "Unsure whether to build a standard resume site or timeline viewer.",
          people: "Antigravity pairing agents",
          pros: "High visual impact, integrates local db, displays AI evolution",
          cons: "Requires managing local ports and complex SVG graphics files",
          outcome: "Completed resizable dashboard, connected local Supermemory SQLite.",
          rating: 5,
        },
      ]),
      projects: JSON.stringify([
        {
          name: "Entropy.me",
          status: "Production Shipped",
          goals: "Executable timeline graph with multi-agent debate features",
          failures: "Hydration errors with Grammarly browser extension widgets",
          predictions: "Identity state tracing dominates simple static portfolios",
        },
      ]),
      weight: JSON.stringify({ importance: 0.98, emotion: "Thrilled", impact: "Very High" }),
    },
  },
];

function makeWelcomeMessage(persona: Persona, dateStr: string): Message {
  return {
    id: `welcome-${Date.now()}`,
    role: persona,
    content:
      persona === "past"
        ? `I am your past self as of ${dateStr}. Ask me about my thoughts, worries, and plans. I only know what happened before this date.`
        : "I am your future self. I have compiled all chronological nodes to predict your trajectory. Let's discuss your career and mindset shifts.",
    timestamp: Date.now(),
  };
}

export default function Home() {
  // --- Temporal lens ---
  const [cutoffTimestamp, setCutoffTimestamp] = useState<number>(
    TIMELINE_MARKERS[1].timestamp
  );
  const [cutoffDateStr, setCutoffDateStr] = useState<string>(
    TIMELINE_MARKERS[1].dateStr
  );

  // --- Persona ---
  const [persona, setPersona] = useState<Persona>("past");

  // --- Active mode ---
  const [activeMode, setActiveMode] = useState<ActiveMode>("chat");

  // --- Fork ---
  const [selectedFork, setSelectedFork] = useState<Fork>("reality");

  // --- UI overlays ---
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isTimelineDropdownOpen, setIsTimelineDropdownOpen] = useState(false);

  // --- Chat state ---
  const [chatMessages, setChatMessages] = useState<Message[]>([
    makeWelcomeMessage("past", TIMELINE_MARKERS[1].dateStr),
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);

  // --- Seed state ---
  const [isSeedingDatabase, setIsSeedingDatabase] = useState(false);

  // ⌘K keyboard shortcut
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsCommandPaletteOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, []);

  // --- Handlers ---
  const handleTimelineSelect = (timestamp: number, dateStr: string) => {
    setCutoffTimestamp(timestamp);
    setCutoffDateStr(dateStr);
    setChatMessages([makeWelcomeMessage(persona, dateStr)]);
    setIsTimelineDropdownOpen(false);
  };

  const handlePersonaChange = (p: Persona) => {
    setPersona(p);
    setChatMessages([makeWelcomeMessage(p, cutoffDateStr)]);
  };

  const handleSendChat = async () => {
    if (!chatInput.trim() || isChatLoading) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}`,
      role: "user",
      content: chatInput,
      timestamp: Date.now(),
    };

    const newMessages = [...chatMessages, userMsg];
    setChatMessages(newMessages);
    setChatInput("");
    setIsChatLoading(true);

    const assistantId = `msg-assistant-${Date.now()}`;
    const assistantMsg: Message = {
      id: assistantId,
      role: persona,
      content: "",
      timestamp: Date.now(),
    };
    setChatMessages((prev) => [...prev, assistantMsg]);

    let forkInstruction = "";
    if (selectedFork === "zoho") {
      forkInstruction =
        "\n\n[HYPOTHETICAL TIMELINE ALTERNATE FORK]: Assume you chose to stay at Zoho and did not pivot to AI or move to the US. Reason from this alternative path.";
    } else if (selectedFork === "startup") {
      forkInstruction =
        "\n\n[HYPOTHETICAL TIMELINE ALTERNATE FORK]: Assume you quit everything to join a high-risk early stage agentic startup immediately.";
    }

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({
            role: m.role === "user" ? "user" : "assistant",
            content: m.content,
          })),
          persona,
          cutoffTimestamp,
          cutoffDateStr: cutoffDateStr + forkInstruction,
        }),
      });

      if (!response.ok) throw new Error("Chat API error");

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      if (!reader) return;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        const chunk = decoder.decode(value, { stream: true });
        setChatMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, content: m.content + chunk } : m
          )
        );
      }
    } catch {
      setChatMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? { ...m, content: "Error: Failed to fetch response from Identity Engine." }
            : m
        )
      );
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleSeedDatabase = async () => {
    setIsCommandPaletteOpen(false);
    setIsSeedingDatabase(true);
    try {
      const response = await fetch("/api/ingest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: "Vamsi Journey Logs",
          entries: SEED_ENTRIES,
        }),
      });
      if (!response.ok) throw new Error("Seeding failed");
      setTimeout(() => window.location.reload(), 600);
    } catch (err) {
      console.error("Seed failed:", err);
    } finally {
      setIsSeedingDatabase(false);
    }
  };

  return (
    <div className="h-dvh bg-[#F5F5F5] flex flex-col">
      {/* Header */}
      <Header
        persona={persona}
        cutoffDateStr={cutoffDateStr}
        activeMode={activeMode}
        isTimelineDropdownOpen={isTimelineDropdownOpen}
        onToggleTimelineDropdown={() =>
          setIsTimelineDropdownOpen((v) => !v)
        }
        onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        onReturnToChat={() => setActiveMode("chat")}
      />

      {/* Timeline dropdown (positioned relative to header right) */}
      {isTimelineDropdownOpen && (
        <div className="fixed top-[52px] right-6 z-50">
          <TimelineDropdown
            cutoffTimestamp={cutoffTimestamp}
            onSelect={handleTimelineSelect}
            onClose={() => setIsTimelineDropdownOpen(false)}
          />
        </div>
      )}

      {/* Main panel area */}
      <div className="flex-1 min-h-0 pt-[52px] pb-20 px-4 flex justify-center items-stretch overflow-hidden">
        <div className="w-full max-w-[640px] my-2 min-h-0 flex flex-col">
          {activeMode === "chat" && (
            <ChatPanel
              messages={chatMessages}
              isLoading={isChatLoading}
              persona={persona}
              cutoffDateStr={cutoffDateStr}
              selectedFork={selectedFork}
              onPersonaChange={handlePersonaChange}
              onClearFork={() => setSelectedFork("reality")}
            />
          )}
          {activeMode === "debate" && (
            <DebatePanel
              cutoffTimestamp={cutoffTimestamp}
              cutoffDateStr={cutoffDateStr}
            />
          )}
          {activeMode === "agents" && (
            <AgentsPanel
              cutoffTimestamp={cutoffTimestamp}
              cutoffDateStr={cutoffDateStr}
            />
          )}
          {activeMode === "decisions" && <DecisionsPanel />}
          {activeMode === "terminal" && <TerminalPanel />}
          {activeMode === "embedding" && <EmbeddingPanel />}
        </div>
      </div>

      {/* Input bar — only in chat mode */}
      {activeMode === "chat" && (
        <InputBar
          value={chatInput}
          onChange={setChatInput}
          onSend={handleSendChat}
          isLoading={isChatLoading}
          persona={persona}
          onOpenCommandPalette={() => setIsCommandPaletteOpen(true)}
        />
      )}

      {/* Command palette */}
      {isCommandPaletteOpen && (
        <CommandPalette
          activeMode={activeMode}
          cutoffTimestamp={cutoffTimestamp}
          persona={persona}
          selectedFork={selectedFork}
          isSeedingDatabase={isSeedingDatabase}
          onClose={() => setIsCommandPaletteOpen(false)}
          onSelectMode={(mode) => {
            setActiveMode(mode);
            setIsCommandPaletteOpen(false);
          }}
          onSelectTimeline={(timestamp, dateStr) => {
            handleTimelineSelect(timestamp, dateStr);
            setIsCommandPaletteOpen(false);
          }}
          onSelectPersona={(p) => {
            handlePersonaChange(p);
            setIsCommandPaletteOpen(false);
          }}
          onSelectFork={(fork) => {
            setSelectedFork(fork);
            setIsCommandPaletteOpen(false);
          }}
          onSeedDatabase={handleSeedDatabase}
        />
      )}
    </div>
  );
}
```

- [ ] **Step 3: Run full test suite**

```bash
npm test
```

Expected: All tests pass. Fix any import errors that reference deleted components.

- [ ] **Step 4: Production build**

```bash
npm run build
```

Expected: Compiles with zero errors and zero type errors. If TypeScript errors appear, fix them before committing.

- [ ] **Step 5: Visual verification**

```bash
npm run dev
```

Open `http://localhost:3000` and verify:

1. Page background is `#F5F5F5`, header is white with `ENTROPY.ME` wordmark left and pills right
2. Chat card fills the center column with `Past You · 2025-08-15` persona toggle visible
3. Empty state shows `P` avatar and "Adjust the timeline and ask anything."
4. Clicking timeline pill opens the dropdown with 6 markers; clicking a marker closes it and updates the pill label
5. `⌘K` (or clicking the pill) opens command palette; Esc closes it
6. Typing in palette search filters modes and timeline markers
7. Selecting "Timeline Debate" from palette replaces chat with two-column DebatePanel; header shows `← Chat`
8. Clicking `← Chat` returns to chat panel
9. Selecting a mode from palette and sending a real debate prompt returns streamed text from the API (requires Supermemory running at `127.0.0.1:6767`)
10. Terminal mode shows dark `#171717` background with green text; `help` command outputs the command list
11. No monospace text visible anywhere outside the terminal panel and decision outcome field
12. Seed Database from palette completes and reloads the page

- [ ] **Step 6: Commit**

```bash
git add app/page.tsx
git commit -m "feat: wire all components in page.tsx — complete UI redesign"
```

- [ ] **Step 7: Final commit — delete old files from git**

```bash
git add -A
git commit -m "chore: remove legacy ChatInterface, GraphView, and Timeline components"
```

---

## Self-Review Checklist

- [x] **Spec §1 (Design principles):** No monospace outside terminal, no gradients, no sidebar, no tab row — covered throughout.
- [x] **Spec §2 (Color tokens):** `#F5F5F5` page, `#FFFFFF` surfaces, `#E5E5E5` borders, `#171717` text — used verbatim in every component.
- [x] **Spec §3 (Page layout):** Three zones (52px header + flex-1 panel + fixed input bar) wired in page.tsx.
- [x] **Spec §4 (Header):** Wordmark + timeline pill + command/back pill. Task 2.
- [x] **Spec §5 (Timeline dropdown):** `animate-slide-down-fast` + outside-click close + 6 markers. Task 2.
- [x] **Spec §6 (Chat panel):** Empty state, user/persona bubbles, loading dots (CSS animation), fork banner, persona toggle. Task 3.
- [x] **Spec §7 (Input bar):** +/input/send, `data-gramm="false"`, persona-aware placeholder, `pb-6` for Mac dock clearance. Task 4.
- [x] **Spec §8 (Command palette):** Search filters modes + timeline + shows forks + actions. `animate-slide-down` + backdrop click + Esc. Task 5.
- [x] **Spec §9 (Secondary modes):** All 5 panels. Timeline pill stays in header; input bar hidden; ← Chat pill. Tasks 6–7.
- [x] **Spec §10 (Transitions):** `duration-150` everywhere; `animate-fade-in` on panel swap; `animate-slide-down` on palette/dropdown. globals.css.
- [x] **Spec §11 (Files):** All creates/deletes/modifies accounted for. Task 7 deletes legacy components.
- [x] **Spec §12 (State):** All 7 state values live in page.tsx; no Zustand/context. Task 7.
- [x] **Type consistency:** `Message`, `ActiveMode`, `Persona`, `Fork` defined once in `lib/types.ts`, imported everywhere.
- [x] **`data-gramm="false"`:** All `<input>` elements in all components have this attribute.
- [x] **`suppressHydrationWarning`:** Stays on `<html>` in layout.tsx (Task 1).
- [x] **SEED_ENTRIES:** Moved from old page.tsx with same data; `handleSeedDatabase` is an async function in new page.tsx.
- [x] **⌘K shortcut:** `useEffect` on `window` in page.tsx with `metaKey || ctrlKey` + `key === "k"`.
