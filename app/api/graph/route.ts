import { NextResponse } from "next/server";
import { supermemory } from "@/lib/supermemory";

export async function GET() {
  try {
    // Call the local Supermemory endpoint to retrieve documents using the SDK client
    const response = await supermemory.documents.list({});

    const documents = response.memories || (response as any).documents || (response as any).results || [];

    // Filter documents relevant to our tag
    const journalDocs = Array.isArray(documents)
      ? documents.filter(
          (doc: any) =>
            doc.containerTags?.includes("entropy-me-ghost") ||
            doc.containerTag === "entropy-me-ghost" ||
            doc.metadata?.dateStr ||
            doc.title?.includes("Logs") ||
            doc.title?.includes("Journal")
        )
      : [];

    // Sort by timestamp
    journalDocs.sort((a: any, b: any) => {
      const tsA = a.metadata?.timestamp || 0;
      const tsB = b.metadata?.timestamp || 0;
      return tsA - tsB;
    });

    // 1. Get detailed documents in parallel to fetch custom metadata schemas
    const detailedDocs = await Promise.all(
      journalDocs.map(async (doc: any) => {
        try {
          return await supermemory.documents.get(doc.id);
        } catch (e) {
          return doc;
        }
      })
    );

    const nodes: any[] = [];
    const links: any[] = [];
    const addedNodesSet = new Set<string>();

    const addUniqueNode = (node: any) => {
      if (!addedNodesSet.has(node.id)) {
        addedNodesSet.add(node.id);
        nodes.push(node);
      }
    };

    // Extract nodes and links from each detailed document
    for (let i = 0; i < detailedDocs.length; i++) {
      const doc = detailedDocs[i] as any;
      const docId = doc.id || `doc_${i}`;
      const docDate = doc.metadata?.dateStr || "Unknown Date";
      const docTimestamp = doc.metadata?.timestamp || Date.now();

      // A. Document Node
      addUniqueNode({
        id: docId,
        label: docDate,
        timestamp: docTimestamp,
        summary: doc.text || doc.content || "Daily Log Entry",
        type: "document",
        metadata: doc.metadata || {},
      });

      // Sequential evolution link
      if (i > 0) {
        const prevDoc = detailedDocs[i - 1] as any;
        links.push({
          source: prevDoc.id || `doc_${i - 1}`,
          target: docId,
          type: "evolution",
        });
      }

      const meta = doc.metadata || {};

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
      let weight = meta.weight || {};
      if (typeof weight === "string") {
        try { weight = JSON.parse(weight); } catch (e) { weight = {}; }
      }

      // B. Process Skills
      if (skills && Array.isArray(skills)) {
        for (const skill of skills) {
          const skillId = `skill_${skill.name.toLowerCase().replace(/\s+/g, "_")}`;
          addUniqueNode({
            id: skillId,
            label: skill.name,
            timestamp: docTimestamp,
            summary: `Skill State: ${skill.status}`,
            type: "skill",
            metadata: {
              name: skill.name,
              status: skill.status,
              updatedAt: docDate,
            },
          });
          links.push({
            source: docId,
            target: skillId,
            type: "skill_ref",
          });
        }
      }

      // C. Process Beliefs
      if (beliefs && Array.isArray(beliefs)) {
        for (const belief of beliefs) {
          const beliefId = `belief_${belief.statement.toLowerCase().replace(/[^a-z0-9]+/g, "_").substring(0, 30)}`;
          addUniqueNode({
            id: beliefId,
            label: belief.statement.substring(0, 25) + (belief.statement.length > 25 ? "..." : ""),
            timestamp: docTimestamp,
            summary: belief.statement,
            type: "belief",
            metadata: {
              statement: belief.statement,
              confidence: belief.confidence,
              createdDate: belief.createdDate,
              updatedDate: belief.updatedDate,
            },
          });
          links.push({
            source: docId,
            target: beliefId,
            type: "belief_ref",
          });
        }
      }

      // D. Process Decisions
      if (decisions && Array.isArray(decisions)) {
        for (const decision of decisions) {
          const decId = decision.id || `dec_${decision.title.toLowerCase().replace(/\s+/g, "_")}`;
          addUniqueNode({
            id: decId,
            label: decision.title,
            timestamp: docTimestamp,
            summary: decision.before,
            type: "decision",
            metadata: decision,
          });
          links.push({
            source: docId,
            target: decId,
            type: "decision_ref",
          });
        }
      }

      // E. Process Projects
      if (projects && Array.isArray(projects)) {
        for (const proj of projects) {
          const projId = `project_${proj.name.toLowerCase().replace(/\s+/g, "_")}`;
          addUniqueNode({
            id: projId,
            label: proj.name,
            timestamp: docTimestamp,
            summary: proj.goals,
            type: "project",
            metadata: proj,
          });
          links.push({
            source: docId,
            target: projId,
            type: "project_ref",
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      nodes,
      links,
    });
  } catch (error: any) {
    console.error("Graph fetch failed:", error);
    return NextResponse.json(
      { error: error.message || "Failed to compile graph data" },
      { status: 500 }
    );
  }
}
