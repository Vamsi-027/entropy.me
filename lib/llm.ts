export interface ChatMessage {
  role: "user" | "model" | "system";
  content: string;
}

/**
 * Generates a stream of responses from the LLM.
 * Supports OpenAI (default if OPENAI_API_KEY is present), Gemini, and Ollama.
 */
export async function streamLLMResponse(
  messages: ChatMessage[],
  systemInstruction?: string
): Promise<ReadableStream<string>> {
  
  // 1. Check for OpenAI (Default if key is configured)
  if (process.env.OPENAI_API_KEY) {
    const formattedMessages = [];
    if (systemInstruction) {
      formattedMessages.push({ role: "system", content: systemInstruction });
    }
    for (const msg of messages) {
      formattedMessages.push({
        role: msg.role === "model" ? "assistant" : msg.role,
        content: msg.content,
      });
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini", // high-performance, cost-effective models
        messages: formattedMessages,
        stream: true,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "");
      throw new Error(`OpenAI API error: ${response.status} ${response.statusText} ${errorText}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    return new ReadableStream<string>({
      async start(controller) {
        if (!reader) {
          controller.close();
          return;
        }
        let buffer = "";
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              const cleaned = line.trim();
              if (cleaned === "") continue;
              if (cleaned === "data: [DONE]") continue;

              if (cleaned.startsWith("data: ")) {
                try {
                  const data = JSON.parse(cleaned.substring(6));
                  const text = data.choices?.[0]?.delta?.content;
                  if (text) {
                    controller.enqueue(text);
                  }
                } catch (e) {
                  // ignore JSON parse error for partial lines
                }
              }
            }
          }
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });
  }

  // 2. Check for Local Ollama Fallback
  const useOllama = process.env.USE_OLLAMA === "true";
  const ollamaUrl = process.env.OLLAMA_BASE_URL || "http://localhost:11434";
  const ollamaModel = process.env.OLLAMA_MODEL || "llama3";

  if (useOllama) {
    const formattedMessages = [];
    if (systemInstruction) {
      formattedMessages.push({ role: "system", content: systemInstruction });
    }
    for (const msg of messages) {
      formattedMessages.push({
        role: msg.role === "model" ? "assistant" : msg.role,
        content: msg.content,
      });
    }

    const response = await fetch(`${ollamaUrl}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: ollamaModel,
        messages: formattedMessages,
        stream: true,
      }),
    });

    if (!response.ok) {
      throw new Error(`Ollama response error: ${response.statusText}`);
    }

    const reader = response.body?.getReader();
    const decoder = new TextDecoder();

    return new ReadableStream<string>({
      async start(controller) {
        if (!reader) {
          controller.close();
          return;
        }
        let buffer = "";
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            buffer += decoder.decode(value, { stream: true });
            const lines = buffer.split("\n");
            buffer = lines.pop() || "";

            for (const line of lines) {
              if (line.trim() === "") continue;
              const parsed = JSON.parse(line);
              if (parsed.message?.content) {
                controller.enqueue(parsed.message.content);
              }
            }
          }
          controller.close();
        } catch (err) {
          controller.error(err);
        }
      },
    });
  }

  // 3. Fallback to Google Gemini
  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey) {
    throw new Error(
      "No valid LLM configuration found. Please set OPENAI_API_KEY, GEMINI_API_KEY, or USE_OLLAMA=true."
    );
  }

  // Dynamic import of Google Gen AI to avoid loading issues if keys are not present
  const { GoogleGenAI } = await import("@google/genai");
  const ai = new GoogleGenAI({ apiKey: geminiApiKey });

  const geminiMessages = messages.map((msg) => ({
    role: msg.role === "system" ? "user" : msg.role,
    parts: [{ text: msg.content }],
  }));

  const responseStream = await ai.models.generateContentStream({
    model: process.env.GEMINI_MODEL || "gemini-2.5-flash",
    contents: geminiMessages,
    config: systemInstruction ? { systemInstruction } : undefined,
  });

  return new ReadableStream<string>({
    async start(controller) {
      try {
        for await (const chunk of responseStream) {
          const text = chunk.text;
          if (text) {
            controller.enqueue(text);
          }
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });
}
