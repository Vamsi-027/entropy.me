import { render, screen, fireEvent } from "@testing-library/react";
import CommandPalette from "@/components/CommandPalette";
import { TIMELINE_MARKERS } from "@/components/TimelineDropdown";

const defaultProps = {
  activeMode: "chat" as const,
  cutoffTimestamp: TIMELINE_MARKERS[1].timestamp,
  persona: "past" as const,
  selectedFork: "reality" as const,
  isSeedingDatabase: false,
  onClose: jest.fn(),
  onSelectMode: jest.fn(),
  onSelectTimeline: jest.fn(),
  onSelectPersona: jest.fn(),
  onSelectFork: jest.fn(),
  onSeedDatabase: jest.fn(),
};

describe("CommandPalette", () => {
  it("renders all 5 mode rows by default", () => {
    render(<CommandPalette {...defaultProps} />);
    expect(screen.getByText("Timeline Debate")).toBeInTheDocument();
    expect(screen.getByText("Multi-Agent Panel")).toBeInTheDocument();
    expect(screen.getByText("Decision Replay")).toBeInTheDocument();
    expect(screen.getByText("Git Terminal")).toBeInTheDocument();
    expect(screen.getByText("Idea Space")).toBeInTheDocument();
  });

  it("filters modes by search query", () => {
    render(<CommandPalette {...defaultProps} />);
    const input = screen.getByPlaceholderText("Search or jump to...");
    fireEvent.change(input, { target: { value: "debate" } });
    expect(screen.getByText("Timeline Debate")).toBeInTheDocument();
    expect(screen.queryByText("Multi-Agent Panel")).not.toBeInTheDocument();
  });

  it("filters timeline markers by search query", () => {
    render(<CommandPalette {...defaultProps} />);
    fireEvent.change(screen.getByPlaceholderText("Search or jump to..."), {
      target: { value: "automl" },
    });
    expect(screen.getByText("SLU AutoML & ATS Resume Roasts")).toBeInTheDocument();
    expect(screen.queryByText("SLU Coursework & BitTorrent Simulator")).not.toBeInTheDocument();
  });

  it("calls onSelectMode when a mode row is clicked", () => {
    const onSelectMode = jest.fn();
    render(<CommandPalette {...defaultProps} onSelectMode={onSelectMode} />);
    fireEvent.click(screen.getByText("Git Terminal"));
    expect(onSelectMode).toHaveBeenCalledWith("terminal");
  });

  it("calls onClose when backdrop is clicked", () => {
    const onClose = jest.fn();
    const { container } = render(
      <CommandPalette {...defaultProps} onClose={onClose} />
    );
    fireEvent.click(container.firstChild as HTMLElement);
    expect(onClose).toHaveBeenCalled();
  });

  it("closes on Escape key", () => {
    const onClose = jest.fn();
    render(<CommandPalette {...defaultProps} onClose={onClose} />);
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalled();
  });
});
