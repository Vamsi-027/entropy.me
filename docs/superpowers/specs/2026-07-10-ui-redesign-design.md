# Entropy.me UI Redesign — Design Spec

**Date:** 2026-07-10  
**Status:** Approved  
**Scope:** Full UI rewrite from scratch. All existing component files are replaced. API routes and lib files are unchanged.

---

## 1. Design Principles

- **Clinical/Product aesthetic** — pure whites, `#F5F5F5` page background, charcoal text, zero personality color. Modeled on kargul.studio's SaaS portfolio output.
- **Chat as hero** — the conversation is the primary interface. Everything else is secondary and hidden until needed.
- **No sidebars, no tab rows** — navigation lives exclusively in the command palette (`⌘K`).
- **No gradients, no box shadows on chrome, no decorative icons in headers.**
- Inter is the only font. Monospace only inside the terminal mode.

---

## 2. Color & Typography Tokens

| Token | Value | Usage |
|---|---|---|
| `--bg-page` | `#F5F5F5` | Page background |
| `--bg-surface` | `#FFFFFF` | Cards, input fields, header |
| `--border` | `#E5E5E5` | All borders and dividers |
| `--text-primary` | `#171717` | Body text, headings |
| `--text-muted` | `#737373` | Labels, timestamps, placeholder text |
| `--accent` | `#171717` | Send button fill, active states |

**Typography:**
- Font: `Inter` (Google Fonts) for all text
- Wordmark: Inter 13px, weight 700, `letter-spacing: 0.12em`
- Body / bubbles: Inter 13px, weight 400
- Labels / timestamps: Inter 10px, weight 400, `--text-muted`
- Monospace: system monospace only inside `>_ Git Terminal` mode

---

## 3. Page Layout

Single full-height page (`height: 100dvh`). Background `#F5F5F5`. Three fixed zones stacked vertically:

```
┌──────────────────────────────────────────────────────┐
│  ENTROPY.ME                    [Past · 2025-08] [⌘K] │  52px — sticky header
├──────────────────────────────────────────────────────┤
│                                                      │
│                ┌──────────────────────┐              │
│                │                      │              │
│                │   Active Panel       │              │  flex-1, scrollable
│                │   (chat or mode)     │              │  640px max-width, centered
│                │                      │              │
│                └──────────────────────┘              │
│                                                      │
├──────────────────────────────────────────────────────┤
│                ┌────────────────[+][↑]┐              │  72px — fixed input bar
│                │ Ask your past self.. │              │  640px max-width, centered
│                └──────────────────────┘              │
└──────────────────────────────────────────────────────┘
```

The active panel is a white card: `border-radius: 16px`, `border: 1px solid #E5E5E5`. It fills the vertical space between header and input bar with `8px` gap on each side.

---

## 4. Header

**Height:** 52px  
**Background:** `#FFFFFF`  
**Bottom border:** `1px solid #E5E5E5`  
**Padding:** `0 24px`  
**Layout:** flex, space-between, align-center

**Left:** `ENTROPY.ME` — Inter 13px, weight 700, `letter-spacing: 0.12em`, color `#171717`

**Right:** Two pill buttons in a row, `gap: 8px`

- **Timeline pill:** `[{persona} · {dateStr} ▾]` — e.g. `[Past You · 2025-08 ▾]`. Clicking opens the timeline dropdown. Style: `border-radius: 999px`, `border: 1px solid #E5E5E5`, `background: #FFFFFF`, `padding: 6px 12px`, Inter 11px, weight 500, `#171717`. On hover: `background: #F5F5F5`.
- **Command pill:** `[⌘K]` — same pill style, text color `#737373`.

No icons, no hamburger, no mobile drawer.

---

## 5. Timeline Dropdown

Triggered by clicking the timeline pill. Renders as an absolute-positioned card below the pill: `border-radius: 12px`, `border: 1px solid #E5E5E5`, `background: #FFFFFF`, `box-shadow: 0 8px 24px rgba(0,0,0,0.06)`, `width: 280px`.

Each of the 6 `TIMELINE_MARKERS` is a row:
- Left: dot indicator (filled `#171717` if active, outline `#E5E5E5` if not)
- Center: `{label}` in 11px weight 600 + `{text}` in 11px muted below
- Click: updates `cutoffTimestamp`, `cutoffDateStr`, updates persona, closes dropdown

Clicking outside closes it. No animation required.

---

## 6. Chat Panel (Default / Hero Mode)

The white panel card contains the full chat experience. No card-within-a-card. Chat messages scroll inside the panel. The panel itself is the scroll container (`overflow-y: auto`).

**Empty state** (no messages beyond welcome):  
Vertically centered inside the card:
- 32px circle avatar: `#F5F5F5` fill, `#E5E5E5` border, letter `P` or `F` in 13px `#737373`
- One line: *"Adjust the timeline and ask anything."* — 13px, `#737373`, centered

**Message bubbles:**

| Type | Alignment | Background | Border | Border-radius |
|---|---|---|---|---|
| User | right | `#FFFFFF` | `1px solid #E5E5E5` | `12px` |
| Persona (Past/Future) | left | `#F5F5F5` | none | `12px` |

Padding: `12px 16px`. Max-width: `80%`. `margin-bottom: 12px`.

Above each persona bubble: `{persona label} · {dateStr}` — 10px, `#737373`, `margin-bottom: 4px`.

**Loading state:** Persona bubble with three animated dots (`●●●` pulsing opacity, 400ms stagger).

**Alternate fork indicator:** When a non-reality fork is active (Stay at Zoho / Join Startup), a slim banner inside the top of the card: `#F5F5F5` background, `1px solid #E5E5E5` bottom border, 11px text — `Fork active: {fork name}`. An `×` to clear.

**Persona toggle:** Two small text buttons inside the panel's top-right corner: `Past You` | `Future You`. Active one is `#171717` weight 600, inactive is `#737373`. No border, no background.

---

## 7. Input Bar

Fixed to the bottom of the viewport. Background transparent (page `#F5F5F5` shows through). `padding: 12px 0 24px`. The 640px centered container holds:

```
[+]  [──────── text input (flex-1) ────────]  [↑]
```

- **`+` button:** 36px circle, `background: #FFFFFF`, `border: 1px solid #E5E5E5`. `+` is 18px, `#737373`. Hover: `background: #F5F5F5`. Click: opens command palette.
- **Text input:** `border-radius: 999px`, `border: 1px solid #E5E5E5`, `background: #FFFFFF`, `padding: 12px 20px`, Inter 13px. Focus: `border-color: #171717` (no glow, no shadow). `data-gramm="false"`.
- **Send button:** 36px circle, `background: #171717`, white arrow-up icon 16px. Disabled (empty input or loading): `background: #E5E5E5`, icon `#A3A3A3`.

---

## 8. Command Palette

**Trigger:** `⌘K` pill in header, or `+` button in input bar, or pressing `⌘K` / `Ctrl+K`.  
**Dismiss:** `Esc`, or clicking the backdrop.

**Overlay:** `position: fixed, inset: 0`, `background: rgba(0,0,0,0.25)`, `z-index: 50`. Click outside card to close.

**Card:** Centered, `top: 20%`, `width: 480px`, `border-radius: 16px`, `background: #FFFFFF`, `border: 1px solid #E5E5E5`, `box-shadow: 0 24px 48px rgba(0,0,0,0.08)`.

**Search input** at top: `border-bottom: 1px solid #E5E5E5`, `padding: 14px 16px`, placeholder `Search or jump to...`, Inter 13px. No border-radius on the input itself (it's flush with the card top).

**Item list** below search. Grouped with section headers in 10px `#737373` uppercase tracked (`MODES`, `TIMELINE`, `ACTIONS`). Each item row: `padding: 10px 16px`, `display: flex`, `gap: 12px`, `align-items: center`. Hover: `background: #F5F5F5`. Active mode row: dot `◉` on the right in `#171717`.

```
MODES
  ↔  Timeline Debate         Start a past vs. future debate
  ⬡  Multi-Agent Panel       Consult 4 expert advisors
  ▶  Decision Replay         Walk through a key decision
  >_ Git Terminal            Identity CLI commands
  ◎  Idea Space              t-SNE embedding drift map

TIMELINE
  ○  2025-03  SLU Coursework & BitTorrent Simulator
  ●  2025-08  Zoho Backend & Career ML Pivot   ← active
  ○  2025-11  Medusa, SamCars & Systems Build
  ○  2026-02  SLU AutoML & ATS Resume Roasts
  ○  2026-06  Karpathy GPT & Agentic AI Focus
  ○  2026-07  Entropy.me Launch & Branding

ACTIONS
  ⟳  Seed Database Logs
  ⊕  Switch to Past You / Future You
```

Selecting a TIMELINE item updates the cutoff and closes the palette. Selecting a MODE swaps the active panel and closes the palette. Selecting an ACTION executes it.

---

## 9. Secondary Mode Panels

When a mode is active, it replaces the chat card in the main column. The **timeline pill stays** in the header — the temporal lens applies to all modes. Only the `⌘K` pill changes: it becomes `[← Chat]` (clicking returns to the chat panel and resets `activeMode` to `"chat"`). The input bar is hidden in all secondary modes — each mode panel manages its own input internally.

All mode panels use the same white card container: `border-radius: 16px`, `border: 1px solid #E5E5E5`, `640px max-width`.

### Timeline Debate
Two equal columns inside the card, separated by `1px solid #E5E5E5` vertical divider.  
Left column header: `Past You · {dateStr}` — 11px, weight 600.  
Right column header: `Future You` — 11px, weight 600.  
Shared prompt input at the bottom of the card spanning full width. `Debate` button right-aligned.

### Multi-Agent Panel
2×2 grid of agent cards inside the white panel. Each mini-card: `border-radius: 12px`, `border: 1px solid #E5E5E5`, `padding: 16px`. Agent role label 10px uppercase muted, response text 12px. Empty state: centered muted text. Prompt input + Evaluate button at the bottom.

### Decision Replay
Left column (200px): scrollable list of decision buttons. Active decision: `background: #171717`, text white. Right column: decision detail fields (Context, Pros/Cons grid, Outcome). All inside the one card.

### Git Terminal
White card with an inner `border-radius: 12px` block filled `#171717`. Terminal text in `font-family: monospace`, 12px, `color: #4ade80` (green-400). Prompt: `entropy >`. Input at the bottom: same dark fill, monospace, green caret.

### Idea Space
SVG scatter plot fills the card body. Dots are `#171717` filled (selected) or `#E5E5E5` bordered (unselected). Dashed connecting path in `#D4D4D4`. Clicking a dot shows a detail sidebar sliding in from the right inside the same card (280px, `border-left: 1px solid #E5E5E5`).

---

## 10. Transitions & Motion

- Color / background / border changes: `transition: all 150ms ease`
- Mode panel swap: `opacity` fade `0→1` over `200ms`
- Command palette open/close: backdrop `opacity 0→1` and card `transform: translateY(-8px)→translateY(0)` over `200ms ease-out`
- Timeline dropdown: same `translateY` pattern, `150ms`
- No layout animations, no page transitions, no spring physics

---

## 11. Files Changed

**Deleted / fully replaced:**
- `app/page.tsx`
- `components/ChatInterface.tsx`
- `components/GraphView.tsx`
- `components/Timeline.tsx`

**New components to create:**
- `components/Header.tsx` — sticky header with wordmark, timeline pill, command pill
- `components/TimelineDropdown.tsx` — dropdown from the timeline pill
- `components/ChatPanel.tsx` — hero chat panel (replaces ChatInterface)
- `components/CommandPalette.tsx` — ⌘K overlay with search, modes, timeline, actions
- `components/modes/DebatePanel.tsx`
- `components/modes/AgentsPanel.tsx`
- `components/modes/DecisionsPanel.tsx`
- `components/modes/TerminalPanel.tsx`
- `components/modes/EmbeddingPanel.tsx`
- `components/InputBar.tsx` — fixed bottom input with + and send

**Modified (minor):**
- `app/layout.tsx` — remove `Outfit` import, keep only `Inter`. Remove `outfit.variable` from `className`. Body class simplified to `bg-[#F5F5F5] text-[#171717] antialiased`.

**Unchanged:**
- `app/api/chat/route.ts`
- `app/api/graph/route.ts`
- `app/api/ingest/route.ts`
- `lib/supermemory.ts`
- `lib/llm.ts`
- `app/globals.css` (Tailwind base stays)

---

## 12. State Architecture

All shared state lives in `app/page.tsx`:

```ts
// Temporal lens
cutoffTimestamp: number
cutoffDateStr: string

// Persona
persona: "past" | "future"

// Active mode
activeMode: "chat" | "debate" | "agents" | "decisions" | "terminal" | "embedding"

// Fork
selectedFork: "reality" | "zoho" | "startup"

// UI overlays
isCommandPaletteOpen: boolean
isTimelineDropdownOpen: boolean
```

Props are drilled down. No context, no Zustand — the app is small enough that prop drilling is clear and traceable.

---

## 13. Out of Scope

- Mobile / responsive layout (desktop-first, no breakpoints needed for this rewrite)
- Dark mode
- Animations beyond the transitions listed in §10
- Any changes to API routes or data model
- New features beyond what exists today
