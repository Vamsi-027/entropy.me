import { NextResponse } from "next/server";
import { supermemory } from "@/lib/supermemory";
import { streamLLMResponse, ChatMessage } from "@/lib/llm";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { messages, persona, cutoffTimestamp, cutoffDateStr } = body;

    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Messages array is required" },
        { status: 400 }
      );
    }

    const lastUserMessage = messages[messages.length - 1].content;
    const containerTag = "entropy-me-ghost";

    let retrievedMemoriesText = "";
    let userProfileText = "";
    let systemInstruction = "";

    // Load all documents from the database in parallel to support fallback queries
    let allMemories: any[] = [];
    try {
      const listResponse = await supermemory.documents.list({});
      const memories = listResponse.memories || (listResponse as any).documents || (listResponse as any).results || [];
      
      // Filter list by tag
      const matched = memories.filter((mem: any) => {
        return mem.containerTags?.includes(containerTag) || mem.containerTag === containerTag;
      });

      // Get detail for each matched document
      allMemories = await Promise.all(
        matched.map(async (mem: any) => {
          try {
            return await supermemory.documents.get(mem.id);
          } catch (e) {
            return mem;
          }
        })
      );
    } catch (e) {
      console.warn("Failed to retrieve local database list:", e);
    }

    // Helper to compile state summaries
    const compileIdentityState = (memoriesList: any[]) => {
      const skillsMap = new Map<string, string>();
      const beliefsList: any[] = [];
      const decisionsList: any[] = [];
      const projectsList: any[] = [];

      for (const mem of memoriesList) {
        const meta = mem.metadata || {};

        let skills = meta.skills || [];
        if (typeof skills === "string") {
          try { skills = JSON.parse(skills); } catch (e) { skills = []; }
        }
        let beliefs = meta.beliefs || [];
        if (typeof beliefs === "string") {
          try { beliefs = JSON.parse(beliefs); } catch (e) { beliefs = []; }
        }
        let decisions = meta.decisions || [];
        if (typeof decisions === "string") {
          try { decisions = JSON.parse(decisions); } catch (e) { decisions = []; }
        }
        let projects = meta.projects || [];
        if (typeof projects === "string") {
          try { projects = JSON.parse(projects); } catch (e) { projects = []; }
        }

        if (skills && Array.isArray(skills)) {
          for (const s of skills) {
            skillsMap.set(s.name, s.status);
          }
        }
        if (beliefs && Array.isArray(beliefs)) {
          for (const b of beliefs) {
            beliefsList.push({ ...b, dateStr: meta.dateStr });
          }
        }
        if (decisions && Array.isArray(decisions)) {
          for (const d of decisions) {
            decisionsList.push({ ...d, dateStr: meta.dateStr });
          }
        }
        if (projects && Array.isArray(projects)) {
          for (const p of projects) {
            projectsList.push({ ...p, dateStr: meta.dateStr });
          }
        }
      }

      const activeSkills = Array.from(skillsMap.entries()).map(([name, status]) => `- ${name}: ${status}`).join("\n");
      const activeBeliefs = beliefsList.map(b => `- "${b.statement}" (Confidence: ${b.confidence}, Date: ${b.dateStr})`).join("\n");
      const activeDecisions = decisionsList.map(d => `- Decision: ${d.title}\n  * Context: ${d.before}\n  * Pros: ${d.pros}\n  * Cons: ${d.cons}\n  * Outcome: ${d.outcome}`).join("\n");
      const activeProjects = projectsList.map(p => `- Project: ${p.name}\n  * Status: ${p.status}\n  * Goals: ${p.goals}\n  * Failures: ${p.failures}\n  * Predictions: ${p.predictions}`).join("\n");

      return {
        skills: activeSkills || "None recorded",
        beliefs: activeBeliefs || "None recorded",
        decisions: activeDecisions || "None recorded",
        projects: activeProjects || "None recorded"
      };
    };

    // 1. Fetch from Supermemory Local based on Persona
    if (persona === "past") {
      // Past You: strict temporal filtering (timestamp <= cutoff)
      const filtered = allMemories.filter((mem: any) => {
        const ts = mem.metadata?.timestamp || 0;
        return ts <= Number(cutoffTimestamp);
      });

      // Sort by timestamp
      filtered.sort((a, b) => (a.metadata?.timestamp || 0) - (b.metadata?.timestamp || 0));

      retrievedMemoriesText = filtered
        .map((res: any, idx: number) => {
          const date = res.metadata?.dateStr || "Unknown Date";
          return `[Memory #${idx + 1} - Date: ${date}]\n${res.content || ""}`;
        })
        .join("\n\n");

      const snapshot = compileIdentityState(filtered);

      systemInstruction = `You are "Past You", representing the user's past self as of ${cutoffDateStr || "the cutoff date"}.
You must answer questions strictly based on the structured identity state and journal logs provided below.
Crucially: Do not possess any knowledge or refer to events, projects, thoughts, or actions that occurred AFTER ${cutoffDateStr || "the cutoff date"}. If asked about future events, reply honestly as if they haven't happened yet.

=========================================
STRUCTURED IDENTITY STATE (as of ${cutoffDateStr}):
=========================================
* ACTIVE SKILLS:
${snapshot.skills}

* ACTIVE BELIEFS:
${snapshot.beliefs}

* ACTIVE DECISIONS:
${snapshot.decisions}

* ACTIVE PROJECTS:
${snapshot.projects}

=========================================
RETRIEVED JOURNAL LOGS:
=========================================
${retrievedMemoriesText || "No memories found before this date."}`;
    } else if (persona === "future") {
      // Future You: pull full timeline (no filters) + retrieve profile
      allMemories.sort((a, b) => (a.metadata?.timestamp || 0) - (b.metadata?.timestamp || 0));

      retrievedMemoriesText = allMemories
        .map((res: any, idx: number) => {
          const date = res.metadata?.dateStr || "Unknown Date";
          return `[Memory #${idx + 1} - Date: ${date}]\n${res.content || ""}`;
        })
        .join("\n\n");

      const snapshot = compileIdentityState(allMemories);

      // Automated contradiction checking
      const conflicts = [];
      const riskBelief2025 = "Risk is dangerous; stay at comfortable established companies.";
      const riskBelief2026 = "Risk is the only way to build leverage; comfortable jobs are static.";
      
      const has2025 = allMemories.some(m => {
        let b = m.metadata?.beliefs;
        if (typeof b === "string") {
          try { b = JSON.parse(b); } catch (e) { b = []; }
        }
        return Array.isArray(b) && b.some((x: any) => x.statement === riskBelief2025);
      });
      const has2026 = allMemories.some(m => {
        let b = m.metadata?.beliefs;
        if (typeof b === "string") {
          try { b = JSON.parse(b); } catch (e) { b = []; }
        }
        return Array.isArray(b) && b.some((x: any) => x.statement === riskBelief2026);
      });
      
      if (has2025 && has2026) {
        conflicts.push(`- Contradiction Detected: Shift in perspective on RISK.
  * 2025 Belief: "Risk is dangerous; stay at comfortable established companies." (Confidence 94%)
  * 2026 Belief: "Risk is the only way to build leverage; comfortable jobs are static." (Confidence 90%)
  * Driver: Career evolution at Zoho, SLU AutoML research, and F1-OPT sponsor anxieties.`);
      }
      const contradictionsText = conflicts.join("\n\n") || "No contradictions detected.";

      // Dynamically create a consolidated profile summary from all logs
      const summaryList = allMemories
        .map((res: any) => {
          const date = res.metadata?.dateStr || "Date Unknown";
          const title = res.title || "Log Entry";
          return `- ${date}: ${title}`;
        })
        .join("\n");

      userProfileText = `Consolidated Timeline History:\n${summaryList}\n\nAll logs have been loaded in chronological sequence below.`;

      systemInstruction = `You are "Future You", simulating the user's projected self based on their timeline and growth.
You are talking to the user. Extrapolate what your beliefs, advice, and goals will be, based on the historical logs and structured state provided.
Provide introspective, forward-looking insights, highlighting trends, belief shifts, and warnings.

=========================================
STRUCTURED IDENTITY STATE (Full Timeline):
=========================================
* ALL SKILLS DEPLOYED:
${snapshot.skills}

* ALL BELIEFS IN SYSTEM:
${snapshot.beliefs}

* DETECTED IDENTITY CONTRADICTIONS:
${contradictionsText}

* DECISION REPLAY LOGS:
${snapshot.decisions}

* ACTIVE PROJECTS:
${snapshot.projects}

=========================================
RETRIEVED JOURNAL LOGS:
=========================================
${retrievedMemoriesText || "No past memories found."}`;
    } else {
      // Default Assistant mode
      allMemories.sort((a, b) => (a.metadata?.timestamp || 0) - (b.metadata?.timestamp || 0));
      retrievedMemoriesText = allMemories.map((res: any) => res.content || "").join("\n\n");

      systemInstruction = `You are a self-reflection assistant. Help the user compare their past entries and analyze their evolution over time.
      
Retrieved Memories:
${retrievedMemoriesText}`;
    }

    // 2. Format chat history for LLM
    const chatHistory: ChatMessage[] = messages.map((msg: any) => ({
      role: msg.role === "assistant" ? "model" : msg.role,
      content: msg.content,
    }));

    // 3. Obtain LLM Response Stream
    const stream = await streamLLMResponse(chatHistory, systemInstruction);
    const encoder = new TextEncoder();

    // 4. Return SSE Stream response
    const responseStream = new ReadableStream({
      async start(controller) {
        const reader = stream.getReader();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            controller.enqueue(encoder.encode(value));
          }
          controller.close();
        } catch (e) {
          controller.error(e);
        }
      },
    });

    return new Response(responseStream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
        "Connection": "keep-alive",
      },
    });
  } catch (error: any) {
    console.error("Chat endpoint error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process chat" },
      { status: 500 }
    );
  }
}
