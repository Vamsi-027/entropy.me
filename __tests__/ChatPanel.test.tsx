import { render, screen, fireEvent } from "@testing-library/react";
import ChatPanel from "@/components/ChatPanel";
import type { Message } from "@/lib/types";

const defaultProps = {
  messages: [] as Message[],
  isLoading: false,
  persona: "past" as const,
  cutoffDateStr: "2025-08-15",
  selectedFork: "reality" as const,
  onPersonaChange: jest.fn(),
  onClearFork: jest.fn(),
};

describe("ChatPanel", () => {
  it("shows empty state when messages array is empty", () => {
    render(<ChatPanel {...defaultProps} messages={[]} />);
    expect(
      screen.getByText("Adjust the timeline and ask anything.")
    ).toBeInTheDocument();
  });

  it("renders user message on the right", () => {
    const messages: Message[] = [
      { id: "1", role: "user", content: "Hello world", timestamp: 0 },
    ];
    render(<ChatPanel {...defaultProps} messages={messages} />);
    expect(screen.getByText("Hello world")).toBeInTheDocument();
  });

  it("renders persona label above assistant bubble", () => {
    const messages: Message[] = [
      { id: "2", role: "past", content: "I am the past.", timestamp: 0 },
    ];
    render(<ChatPanel {...defaultProps} messages={messages} />);
    expect(screen.getByText("I am the past.")).toBeInTheDocument();
    // Verify that the persona label also appears (it should appear above the bubble)
    const personaLabels = screen.getAllByText(/Past You · 2025-08-15/);
    expect(personaLabels.length).toBeGreaterThan(0);
  });

  it("shows fork banner when fork is not reality", () => {
    render(<ChatPanel {...defaultProps} selectedFork="zoho" />);
    expect(screen.getByText(/Fork active: Stay at Zoho/)).toBeInTheDocument();
  });

  it("calls onClearFork when × is clicked", () => {
    const onClearFork = jest.fn();
    render(
      <ChatPanel {...defaultProps} selectedFork="zoho" onClearFork={onClearFork} />
    );
    fireEvent.click(screen.getByText("×"));
    expect(onClearFork).toHaveBeenCalled();
  });

  it("calls onPersonaChange with 'future' when Future You button clicked", () => {
    const onPersonaChange = jest.fn();
    render(<ChatPanel {...defaultProps} onPersonaChange={onPersonaChange} />);
    fireEvent.click(screen.getByText("Future You"));
    expect(onPersonaChange).toHaveBeenCalledWith("future");
  });
});
