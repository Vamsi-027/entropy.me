"use client";

import React, { useState, useEffect, useRef } from "react";
import { TIMELINE_MARKERS } from "@/components/TimelineDropdown";
import type { ActiveMode, Persona, Fork } from "@/lib/types";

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
      className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#F5F5F5] transition-all duration-150 text-left"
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
              <SectionHeader label="MODES" />
              {filteredModes.map((mode) => (
                <Row
                  key={mode.id}
                  icon={mode.icon}
                  label={mode.label}
                  description={mode.description}
                  onClick={() => { onSelectMode(mode.id); onClose(); }}
                  isActive={activeMode === mode.id}
                />
              ))}
            </>
          )}

          {/* Timeline */}
          {filteredTimeline.length > 0 && (
            <>
              <SectionHeader label="TIMELINE" />
              {filteredTimeline.map((marker) => (
                <Row
                  key={marker.label}
                  icon={cutoffTimestamp === marker.timestamp ? "●" : "○"}
                  label={marker.label}
                  description={marker.text}
                  onClick={() => { onSelectTimeline(marker.timestamp, marker.dateStr); onClose(); }}
                  isActive={cutoffTimestamp === marker.timestamp}
                />
              ))}
            </>
          )}

          {/* Actions */}
          {showActions && (
            <>
              <SectionHeader label="ACTIONS" />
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
                onClick={() => { onSelectPersona(persona === "past" ? "future" : "past"); onClose(); }}
              />
            </>
          )}

          {/* Timeline Fork */}
          {showForks && (
            <>
              <SectionHeader label="TIMELINE FORK" />
              {FORK_OPTIONS.map((fork) => (
                <Row
                  key={fork.id}
                  icon="⤷"
                  label={fork.label}
                  onClick={() => { onSelectFork(fork.id); onClose(); }}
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
