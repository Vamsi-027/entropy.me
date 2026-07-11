import { render, screen, fireEvent } from "@testing-library/react";
import TimelineDropdown, { TIMELINE_MARKERS } from "@/components/TimelineDropdown";

describe("TimelineDropdown", () => {
  it("renders all 6 timeline markers", () => {
    render(
      <TimelineDropdown
        cutoffTimestamp={TIMELINE_MARKERS[1].timestamp}
        onSelect={jest.fn()}
        onClose={jest.fn()}
      />
    );
    expect(screen.getAllByRole("button")).toHaveLength(6);
  });

  it("calls onSelect with correct timestamp when a marker is clicked", () => {
    const onSelect = jest.fn();
    render(
      <TimelineDropdown
        cutoffTimestamp={TIMELINE_MARKERS[0].timestamp}
        onSelect={onSelect}
        onClose={jest.fn()}
      />
    );
    fireEvent.click(screen.getByText("2025-08"));
    expect(onSelect).toHaveBeenCalledWith(
      TIMELINE_MARKERS[1].timestamp,
      TIMELINE_MARKERS[1].dateStr
    );
  });

  it("shows filled dot for active marker", () => {
    const { container } = render(
      <TimelineDropdown
        cutoffTimestamp={TIMELINE_MARKERS[2].timestamp}
        onSelect={jest.fn()}
        onClose={jest.fn()}
      />
    );
    // Active marker dot has bg-[#171717] class
    const dots = container.querySelectorAll(".rounded-full");
    // There are 6 dots; the active one (index 2) has the filled class
    expect(dots[2].className).toContain("bg-[#171717]");
  });
});
