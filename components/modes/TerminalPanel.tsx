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
          className="text-[10px] font-mono text-emerald-600 hover:text-emerald-400 transition-all duration-150 uppercase tracking-wider flex-shrink-0"
        >
          Run
        </button>
      </form>
    </div>
  );
}
