"use client";

import React, { useRef, useEffect } from "react";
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
    if (bottomRef.current && typeof bottomRef.current.scrollIntoView === "function") {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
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
            className={`px-2 py-1 text-[11px] rounded transition-all duration-150 ${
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
            className={`px-2 py-1 text-[11px] rounded transition-all duration-150 ${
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
            className="text-[13px] text-[#737373] hover:text-[#171717] leading-none transition-all duration-150"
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
                  {msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex flex-col items-start mr-auto max-w-[80%]">
                <span className="text-[10px] text-[#737373] mb-1">
                  {persona === "past" ? `Past You · ${cutoffDateStr}` : "Future You"}
                </span>
                <div className="px-4 py-3 rounded-xl bg-[#F5F5F5] text-[#171717]">
                  <span className="flex items-center gap-2 text-[#737373]">
                    <span className="dot-1 inline-block">●</span>
                    <span className="dot-2 inline-block">●</span>
                    <span className="dot-3 inline-block">●</span>
                  </span>
                </div>
              </div>
            )}
          </div>
        )}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}
