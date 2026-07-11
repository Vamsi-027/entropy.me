"use client";

import React, { useState } from "react";

const POINTS = [
  {
    year: 2022,
    x: 70,
    y: 220,
    label: "Java, APIs, Zoho",
    summary:
      "Focus on distributed systems, Redis caching, Zoho enterprise workflows.",
  },
  {
    year: 2023,
    x: 120,
    y: 170,
    label: "US Relocation, SLU",
    summary:
      "Relocated to US, studied BitTorrent protocol and database schema specs.",
  },
  {
    year: 2024,
    x: 190,
    y: 130,
    label: "AutoML, ATS Roasts",
    summary:
      "Focused on automated hyperparameter tuning and ATS parsing templates.",
  },
  {
    year: 2025,
    x: 260,
    y: 100,
    label: "Medusa, Serverless",
    summary:
      "E-commerce APIs, Stripe integrations, Neon Serverless db branches.",
  },
  {
    year: 2026,
    x: 330,
    y: 60,
    label: "Transformers, Agents",
    summary:
      "Obsession with Karpathy GPT models, cyclic graphs (LangGraph), Entropy.",
  },
];

export default function EmbeddingPanel() {
  const [selectedYear, setSelectedYear] = useState(2026);
  const selected = POINTS.find((p) => p.year === selectedYear)!;

  return (
    <div className="h-full bg-white border border-[#E5E5E5] rounded-2xl flex flex-col overflow-hidden animate-fade-in">
      <div className="px-5 py-3 border-b border-[#E5E5E5] flex-shrink-0">
        <span className="text-[11px] font-semibold text-[#171717] uppercase tracking-wider">
          t-SNE Identity Embedding Drift
        </span>
      </div>

      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* SVG plot */}
        <div className="flex-1 bg-[#FAFAFA] overflow-hidden">
          <svg className="w-full h-full" viewBox="0 0 400 260">
            <path
              d="M 70 220 Q 110 160 190 130 T 330 60"
              fill="none"
              stroke="#E5E5E5"
              strokeWidth={1.5}
              strokeDasharray="4,4"
            />
            {POINTS.map((pt) => {
              const isSel = selectedYear === pt.year;
              return (
                <g
                  key={pt.year}
                  transform={`translate(${pt.x}, ${pt.y})`}
                  className="cursor-pointer select-none"
                  onClick={() => setSelectedYear(pt.year)}
                >
                  <circle
                    r={isSel ? 7 : 5}
                    fill={isSel ? "#171717" : "#FFFFFF"}
                    stroke={isSel ? "#171717" : "#D4D4D4"}
                    strokeWidth={isSel ? 0 : 1.5}
                    style={{ transition: "all 150ms ease" }}
                  />
                  <text
                    y={isSel ? -12 : 16}
                    textAnchor="middle"
                    fill={isSel ? "#171717" : "#A3A3A3"}
                    fontSize={9}
                    fontWeight={isSel ? "700" : "400"}
                    style={{ fontFamily: "Inter, sans-serif" }}
                  >
                    {pt.year}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Detail panel */}
        <div className="w-[220px] flex-shrink-0 border-l border-[#E5E5E5] overflow-y-auto px-5 py-5 space-y-4">
          <div>
            <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
              Year Node
            </div>
            <div className="text-[13px] font-semibold text-[#171717]">
              {selected.year} Snapshot
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
              Coordinates
            </div>
            <div className="text-[11px] text-[#171717]">
              X: {selected.x} · Y: {selected.y}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
              Cluster
            </div>
            <div className="text-[12px] font-semibold text-[#171717]">
              {selected.label}
            </div>
          </div>
          <div>
            <div className="text-[10px] text-[#737373] uppercase tracking-wider mb-1">
              Details
            </div>
            <p className="text-[12px] text-[#737373] leading-relaxed">
              {selected.summary}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
