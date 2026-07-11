"use client";

import React, { useEffect, useRef } from "react";

export const TIMELINE_MARKERS = [
  {
    label: "2025-03",
    dateStr: "2025-03-10",
    timestamp: new Date("2025-03-10").getTime(),
    text: "SLU Coursework & BitTorrent Simulator",
  },
  {
    label: "2025-08",
    dateStr: "2025-08-15",
    timestamp: new Date("2025-08-15").getTime(),
    text: "Zoho Backend & Career ML Pivot",
  },
  {
    label: "2025-11",
    dateStr: "2025-11-12",
    timestamp: new Date("2025-11-12").getTime(),
    text: "Medusa, SamCars & Systems Build",
  },
  {
    label: "2026-02",
    dateStr: "2026-02-22",
    timestamp: new Date("2026-02-22").getTime(),
    text: "SLU AutoML & ATS Resume Roasts",
  },
  {
    label: "2026-06",
    dateStr: "2026-06-18",
    timestamp: new Date("2026-06-18").getTime(),
    text: "Karpathy GPT & Agentic AI Focus",
  },
  {
    label: "2026-07",
    dateStr: "2026-07-10",
    timestamp: new Date("2026-07-10").getTime(),
    text: "Entropy.me Launch & Branding",
  },
];

interface TimelineDropdownProps {
  cutoffTimestamp: number;
  onSelect: (timestamp: number, dateStr: string) => void;
  onClose: () => void;
}

export default function TimelineDropdown({
  cutoffTimestamp,
  onSelect,
  onClose,
}: TimelineDropdownProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="absolute top-[calc(100%+8px)] right-0 w-[280px] bg-white border border-[#E5E5E5] rounded-xl shadow-[0_8px_24px_rgba(0,0,0,0.06)] z-50 overflow-hidden animate-slide-down-fast"
    >
      {TIMELINE_MARKERS.map((marker) => {
        const isActive = cutoffTimestamp === marker.timestamp;
        return (
          <button
            key={marker.label}
            onClick={() => {
              onSelect(marker.timestamp, marker.dateStr);
              onClose();
            }}
            className="w-full flex items-start gap-3 px-4 py-3 hover:bg-[#F5F5F5] transition-all duration-150 text-left"
          >
            <span
              className={`mt-[3px] w-2 h-2 rounded-full border flex-shrink-0 transition-all duration-150 ${
                isActive
                  ? "bg-[#171717] border-[#171717]"
                  : "bg-white border-[#E5E5E5]"
              }`}
            />
            <div>
              <div
                className={`text-[11px] font-semibold leading-none ${
                  isActive ? "text-[#171717]" : "text-[#737373]"
                }`}
              >
                {marker.label}
              </div>
              <div className="text-[11px] text-[#737373] mt-1 leading-snug">
                {marker.text}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
