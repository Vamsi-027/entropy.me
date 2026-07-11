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
