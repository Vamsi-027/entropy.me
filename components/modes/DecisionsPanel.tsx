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
            className={`w-full text-left px-4 py-3 transition-all duration-150 ${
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
            &ldquo;{dec.before}&rdquo;
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3 bg-[#F5F5F5] rounded-xl p-4">
          <div>
            <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
              Pros
            </div>
            <p className="text-[12px] text-[#171717] leading-relaxed">{dec.pros}</p>
          </div>
          <div>
            <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
              Cons
            </div>
            <p className="text-[12px] text-[#737373] leading-relaxed">{dec.cons}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
              Consulted
            </div>
            <p className="text-[12px] text-[#171717]">{dec.people}</p>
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
          <p className="text-[11px] text-[#171717] bg-[#F5F5F5] rounded-xl p-4 leading-relaxed">
            {dec.outcome}
          </p>
        </div>
      </div>
    </div>
  );
}
