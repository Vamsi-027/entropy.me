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
    } catch {
      setPastText("[Past You is unavailable — check connection.]");
    }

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
    } catch {
      setFutureText("[Future You is unavailable — check connection.]");
    }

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
          className="flex-1 bg-[#F5F5F5] border border-[#E5E5E5] rounded-full px-4 py-2.5 text-[13px] text-[#171717] outline-none focus:border-[#171717] disabled:opacity-50 transition-all duration-150"
        />
        <button
          type="submit"
          disabled={isDebating || !prompt.trim()}
          className="px-5 py-2.5 bg-[#171717] text-white text-[11px] font-medium rounded-full hover:bg-[#262626] disabled:opacity-40 transition-all duration-150 flex items-center gap-1.5 flex-shrink-0"
        >
          <Users size={11} />
          Debate
        </button>
      </form>
    </div>
  );
}
