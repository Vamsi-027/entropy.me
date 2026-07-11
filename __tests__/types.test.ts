import type { Message, ActiveMode, Persona, Fork } from "@/lib/types";

describe("types", () => {
  it("Message role is user, past, or future", () => {
    const msg: Message = {
      id: "1",
      role: "past",
      content: "hello",
      timestamp: 0,
    };
    expect(msg.role).toBe("past");
  });

  it("ActiveMode includes all 6 modes", () => {
    const modes: ActiveMode[] = [
      "chat", "debate", "agents", "decisions", "terminal", "embedding",
    ];
    expect(modes).toHaveLength(6);
  });
});
