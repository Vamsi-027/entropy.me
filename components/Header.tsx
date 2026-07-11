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
  isTimelineDropdownOpen,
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
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#E5E5E5] text-[11px] font-medium text-[#171717] hover:bg-[#F5F5F5] transition-all duration-150 select-none ${isTimelineDropdownOpen ? 'bg-[#F5F5F5]' : 'bg-white'}`}
          >
            {personaLabel} · {dateLabel}
            <span className="text-[9px] text-[#737373]">▾</span>
          </button>
        </div>

        {/* Command / Back pill */}
        {activeMode === "chat" ? (
          <button
            onClick={onOpenCommandPalette}
            className="px-3 py-1.5 rounded-full border border-[#E5E5E5] bg-white text-[11px] text-[#737373] hover:bg-[#F5F5F5] transition-all duration-150 select-none"
          >
            ⌘K
          </button>
        ) : (
          <button
            onClick={onReturnToChat}
            className="px-3 py-1.5 rounded-full border border-[#E5E5E5] bg-white text-[11px] text-[#737373] hover:bg-[#F5F5F5] transition-all duration-150 select-none"
          >
            ← Chat
          </button>
        )}
      </div>
    </header>
  );
}
