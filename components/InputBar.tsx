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
          className="w-9 h-9 rounded-full bg-white border border-[#E5E5E5] flex items-center justify-center text-[#737373] hover:bg-[#F5F5F5] transition-all duration-150 flex-shrink-0"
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
          className="flex-1 bg-white border border-[#E5E5E5] rounded-full px-5 py-3 text-[13px] text-[#171717] placeholder:text-[#A3A3A3] outline-none focus:border-[#171717] transition-all duration-150 disabled:opacity-50"
        />

        {/* Send button */}
        <button
          onClick={onSend}
          disabled={isDisabled}
          aria-label="Send message"
          className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 transition-all duration-150 ${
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
