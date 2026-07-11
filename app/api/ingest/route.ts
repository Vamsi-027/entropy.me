import { NextResponse } from "next/server";
import { supermemory } from "@/lib/supermemory";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { content, filename, entries: clientEntries } = body;

    let entries: { dateStr: string; timestamp: number; text: string; metadata?: any }[] = [];

    if (clientEntries && Array.isArray(clientEntries)) {
      entries = clientEntries;
    } else {
      if (!content || typeof content !== "string") {
        return NextResponse.json(
          { error: "Content must be a non-empty string" },
          { status: 400 }
        );
      }

      // Split markdown content by date headers.
      // E.g., matches: "## 2024-03-12" or "### 2024/03/12"
      // Also captures the header text to parse the date.
      const dateHeaderRegex = /^(?:#+)\s*(\d{4}[-/]\d{2}[-/]\d{2})/gm;

      // Find all date matches and indices
      const matches: { dateStr: string; index: number }[] = [];
      let match;
      while ((match = dateHeaderRegex.exec(content)) !== null) {
        matches.push({
          dateStr: match[1].replace(/\//g, "-"), // standardise to YYYY-MM-DD
          index: match.index,
        });
      }

      if (matches.length === 0) {
        // No date headers found. Treat the entire content as one document with current date.
        const now = new Date();
        entries.push({
          dateStr: now.toISOString().split("T")[0],
          timestamp: now.getTime(),
          text: content,
        });
      } else {
        // Slice content into date segments
        for (let i = 0; i < matches.length; i++) {
          const currentMatch = matches[i];
          const nextMatch = matches[i + 1];

          // Find start of content (after header line)
          const headerEndIndex = content.indexOf("\n", currentMatch.index);
          const startIndex = headerEndIndex !== -1 ? headerEndIndex + 1 : currentMatch.index;
          const endIndex = nextMatch ? nextMatch.index : content.length;

          const segmentText = content.substring(startIndex, endIndex).trim();
          if (segmentText.length > 0) {
            const parsedDate = new Date(currentMatch.dateStr);
            const timestamp = isNaN(parsedDate.getTime()) ? Date.now() : parsedDate.getTime();

            entries.push({
              dateStr: currentMatch.dateStr,
              timestamp: timestamp,
              text: segmentText,
            });
          }
        }
      }
    }

    // Ingest each entry into Supermemory Local
    const containerTag = "entropy-me-ghost";
    const ingestedList = [];

    for (const entry of entries) {
      // Ingest daily journal entry
      const addedDoc: any = await supermemory.add({
        content: `Date: ${entry.dateStr}\n\n${entry.text}`,
        containerTag: containerTag,
        title: `${filename || "Journal"} - ${entry.dateStr}`,
        // Note: Supermemory supports custom metadata to store the timestamp
        metadata: {
          timestamp: entry.timestamp,
          dateStr: entry.dateStr,
          source: filename || "Journal Upload",
          title: `${filename || "Journal"} - ${entry.dateStr}`,
          ...(entry.metadata || {}),
        },
      } as any);
      
      ingestedList.push({
        date: entry.dateStr,
        timestamp: entry.timestamp,
        documentId: addedDoc.documentId || addedDoc.id || null,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Successfully split and ingested ${entries.length} daily entries.`,
      entries: ingestedList,
    });
  } catch (error: any) {
    console.error("Ingestion failed:", error);
    return NextResponse.json(
      { error: error.message || "Failed to process ingestion" },
      { status: 500 }
    );
  }
}
