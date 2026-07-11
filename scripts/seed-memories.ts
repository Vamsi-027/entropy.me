import Supermemory from "supermemory";

// Seeding logs covering a 5-year evolution span (2021 to 2026)
const sampleJournals = `
## 2021-04-12
Just finished my first month at MegaCorp. The salary is amazing and the office looks like a spaceship. I really want to prove myself here. My current goal is to get promoted to Senior Engineer within 18 months, build my savings, and buy a nice apartment in the city. Working late nights is exhausting but totally worth the career acceleration.

## 2022-09-18
It's been a tough few months. I got the promotion, but I'm feeling incredibly burned out. I spend 10 hours a day in meetings and coding large enterprise pipelines that feel like they don't matter. My back hurts, and I haven't worked out in weeks. I'm starting to realize that money and titles aren't worth my mental health. I need to make a change. I want more freedom, not just corporate ladder climbs.

## 2023-01-05
Started a new fully remote job today. The pay is slightly less, but I have my mornings back. I started jogging and cooking my own meals. I've also been experimenting with local-first software and running small projects on my own machine. It feels refreshing to build software because I enjoy it, rather than just shifting JSON elements in corporate microservices.

## 2024-06-15
I have been diving deep into AI agents and local vector databases. I spent this weekend building with Supermemory Local and Ollama. My philosophy on technology is shifting. I no longer care about scale for the sake of scale; I care about agency and building tools that amplify individual human capabilities. I'm starting to think about leaving full-time work to build independent tools.

## 2025-11-20
It has been six months since I went independent. It's scary not having a bi-weekly paycheck, but I've never felt more alive. I've launched three small local-first tools. My health is better than ever, and I've spent so much quality time with family. I've realized that the ultimate luxury is control over your time, not the size of your bank account.

## 2026-05-10
Reflecting on the last 5 years. In 2021, I wanted corporate success and status. In 2026, I value autonomy, physical health, and building handcrafted tools with first-principles architectures. I run everything local, keep my dependencies minimal, and value deep focus. I am exactly where I need to be.
`;

async function seed() {
  console.log("Starting Supermemory Local seeding...");

  const client = new Supermemory({
    apiKey: process.env.SUPERMEMORY_API_KEY || "sm_local_dev_key",
    baseURL: process.env.SUPERMEMORY_API_URL || "http://localhost:6767/v3",
  });

  const containerTag = "entropy-me-ghost";

  // Parse daily entries
  const dateHeaderRegex = /^##\s*(\d{4}-\d{2}-\d{2})/gm;
  const entries: { dateStr: string; timestamp: number; text: string }[] = [];
  
  const matches: { dateStr: string; index: number }[] = [];
  let match;
  while ((match = dateHeaderRegex.exec(sampleJournals)) !== null) {
    matches.push({
      dateStr: match[1],
      index: match.index,
    });
  }

  for (let i = 0; i < matches.length; i++) {
    const currentMatch = matches[i];
    const nextMatch = matches[i + 1];
    
    const headerEndIndex = sampleJournals.indexOf("\n", currentMatch.index);
    const startIndex = headerEndIndex !== -1 ? headerEndIndex + 1 : currentMatch.index;
    const endIndex = nextMatch ? nextMatch.index : sampleJournals.length;
    
    const segmentText = sampleJournals.substring(startIndex, endIndex).trim();
    if (segmentText.length > 0) {
      const parsedDate = new Date(currentMatch.dateStr);
      entries.push({
        dateStr: currentMatch.dateStr,
        timestamp: parsedDate.getTime(),
        text: segmentText,
      });
    }
  }

  console.log(`Parsed ${entries.length} seed journal entries.`);

  for (const entry of entries) {
    console.log(`Ingesting entry for date ${entry.dateStr}...`);
    try {
      await client.add({
        content: `Date: ${entry.dateStr}\n\n${entry.text}`,
        containerTag: containerTag,
        title: `Seed Journal - ${entry.dateStr}`,
        metadata: {
          timestamp: entry.timestamp,
          dateStr: entry.dateStr,
          source: "Seed Script",
          title: `Seed Journal - ${entry.dateStr}`,
        },
      } as any);
      console.log(`✓ Ingested ${entry.dateStr}`);
    } catch (err) {
      console.error(`✗ Failed to ingest ${entry.dateStr}:`, err);
    }
  }

  console.log("Seeding complete!");
}

seed().catch(console.error);
