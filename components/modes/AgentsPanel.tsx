"use client";

import React, { useState } from "react";
import { RefreshCw, Sparkles } from "lucide-react";

interface AgentsPanelProps {
  cutoffTimestamp: number;
  cutoffDateStr: string;
}

const AGENTS = [
  { key: "engineer", role: "Engineer", colorClass: "border-[#E5E5E5] bg-white" },
  { key: "founder", role: "Founder", colorClass: "border-[#E5E5E5] bg-white" },
  { key: "investor", role: "Investor", colorClass: "border-[#E5E5E5] bg-white" },
  { key: "designer", role: "Designer", colorClass: "border-[#E5E5E5] bg-white" },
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
          className="flex-1 bg-[#F5F5F5] border border-[#E5E5E5] rounded-full px-4 py-2.5 text-[13px] text-[#171717] outline-none focus:border-[#171717] disabled:opacity-50 transition-all duration-150"
        />
        <button
          type="submit"
          disabled={isEvaluating || !query.trim()}
          className="px-5 py-2.5 bg-[#171717] text-white text-[11px] font-medium rounded-full hover:bg-[#262626] disabled:opacity-40 transition-all duration-150 flex-shrink-0"
        >
          Evaluate
        </button>
      </form>
    </div>
  );
}
