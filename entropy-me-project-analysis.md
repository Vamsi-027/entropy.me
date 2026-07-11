# Project Analysis Report: Entropy.me (Conversation Ghost)

**Date**: July 10, 2026  
**Prepared for**: Supermemory Local Hackathon (<localhost:6767>)  
**Role**: Senior Software Engineer & Product Manager Analysis

## Executive Summary

**Entropy.me** is a time-travel self-reflection tool built on Supermemory Local. Users chat with "Past You" (strictly time-filtered memories up to a cutoff date) and "Future You" (predictive simulation based on graph derives, updates, and trends). Side-by-side debates reveal personal evolution.

**Hackathon Value**: Highly demoable, emotionally resonant, and a perfect showcase of Supermemory's living knowledge graph (temporal reasoning, profiles, updates/derives/extends, hybrid search). Fully local/offline. Strong potential for judges' and people's choice awards.

**Recommended MVP Scope**: Achievable in 2–3 days. Focus on core interaction + polish.

**Risk Level**: Medium-low. Go for it.

## 1. Vision & Value Proposition

- **Core Experience**: "Talk to every version of yourself."
- **Key Features**:
  - Past You: Responses grounded only in pre-cutoff memories.
  - Future You: Extrapolates likely beliefs using current graph state.
  - Debate Mode: Multi-ghost conversation with highlighted changes.
  - Visual Timeline + Graph Snippets.
- **Tagline**: "Entropy of Self – Navigate your timeline."

**Why It Stands Out**: Transforms dry memory retrieval into a philosophical, interactive journey. Demonstrates real value of Supermemory beyond basic RAG.

## 2. Technical Architecture

### Stack
- **Memory Layer**: Supermemory Local (`localhost:6767`) + TypeScript SDK.
- **Frontend**: Next.js (or Tauri for desktop) with chat UI, timeline slider, React Flow for graph viz.
- **LLM**: Ollama (local model) for persona generation.
- **Ingestion**: Custom script for chat exports/journals (JSON/text) with timestamp metadata.

### Data Flow
1. User ingests conversations → Supermemory builds graph with `containerTag: "ghost-conversations"` + timestamps.
2. Query: Time-scoped hybrid search + profile retrieval.
3. Response: Retrieve context → Craft persona prompt → Stream LLM output.

**Key Supermemory Usage**:
- Temporal filtering via metadata.
- Graph relationships (updates for belief changes, derives for insights).
- User profiles for consistent voice.

**Non-Functional Requirements**:
- 100% local/offline.
- Fast responses (<2s target).
- Responsive UI.

## 3. Feature Roadmap

### MVP (Core for Submission)
- Ingestion from sample/personal data.
- Past You mode (time presets or slider).
- Future You mode.
- Basic debate interface.
- Simple graph highlights.
- Dark-themed, polished chat UI.
- Demo video script.

### Stretch Goals
- Voice I/O (Whisper + TTS).
- Advanced graph visualization.
- Insight reports / export.
- One-click sample datasets.
- Animations and transitions.

### Post-Hackathon
- Mobile PWA.
- Multi-persona support (e.g., "Team You").
- Integration with journals or other tools.

## 4. Risks & Mitigations

- **Temporal Accuracy**: Mitigate with metadata + prompt engineering.
- **LLM Drift**: Heavy grounding in retrieved memories.
- **Performance**: Limit demo dataset size; optimize queries.
- **Polish**: Use shadcn/ui + Tailwind; prioritize video demo.
- **Name/Domain**: Check entropy.me availability; fallback to TalkToPastYou.

## 5. Timeline (Hackathon Window)

**Friday (Today)**:
- Setup Supermemory + ingestion script.
- Create sample dataset.
- Initialize Next.js repo + basic chat.

**Saturday**:
- Implement Past/Future logic + prompts.
- Build UI + timeline.

**Sunday**:
- Debate mode + graph integration.
- Polish + record demo.
- Submit to Discord.

**Total Effort**: 12–20 hours.

## 6. Success Criteria & Demo Strategy

**Metrics**:
- Technical depth (clear Supermemory graph usage).
- User wow-factor (engaging self-debate).
- Polish (smooth UI, compelling video).

**Demo Script Outline** (2–3 minutes):
1. Introduce problem (self-evolution is hard to see).
2. Quick ingestion.
3. Live Past You chat.
4. Switch to Future You + debate.
5. Reveal graph insights.
6. Close with Supermemory local credit.

## 7. Future Potential

- Personal growth / journaling tool.
- Creative writing aid.
- Enterprise retrospectives.
- Monetization via Dodo (premium features or hosted sync).

**Recommendation**: Proceed immediately with **Entropy.me**. Strong winner potential due to uniqueness and technical showcase.

---

**Next Steps**:
- Confirm name and start coding.
- Questions? Reach out for code templates, prompts, or refinements.

*Generated for hackathon use. Update as project evolves.*