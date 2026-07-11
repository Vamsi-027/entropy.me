import { render, screen, fireEvent } from "@testing-library/react";
import InputBar from "@/components/InputBar";

const defaultProps = {
  value: "",
  onChange: jest.fn(),
  onSend: jest.fn(),
  isLoading: false,
  persona: "past" as const,
  onOpenCommandPalette: jest.fn(),
};

describe("InputBar", () => {
  it("renders placeholder for past persona", () => {
    render(<InputBar {...defaultProps} persona="past" />);
    expect(
      screen.getByPlaceholderText("Ask your past self...")
    ).toBeInTheDocument();
  });

  it("renders placeholder for future persona", () => {
    render(<InputBar {...defaultProps} persona="future" />);
    expect(
      screen.getByPlaceholderText("Ask your future self...")
    ).toBeInTheDocument();
  });

  it("send button is disabled when value is empty", () => {
    render(<InputBar {...defaultProps} value="" />);
    const buttons = screen.getAllByRole("button");
    const sendButton = buttons[buttons.length - 1];
    expect(sendButton).toBeDisabled();
  });

  it("send button is enabled when value is non-empty", () => {
    render(<InputBar {...defaultProps} value="Hello" />);
    const buttons = screen.getAllByRole("button");
    const sendButton = buttons[buttons.length - 1];
    expect(sendButton).not.toBeDisabled();
  });

  it("calls onOpenCommandPalette when + button is clicked", () => {
    const onOpenCommandPalette = jest.fn();
    render(
      <InputBar {...defaultProps} onOpenCommandPalette={onOpenCommandPalette} />
    );
    fireEvent.click(screen.getByTitle("Open command palette"));
    expect(onOpenCommandPalette).toHaveBeenCalled();
  });

  it("calls onSend when Enter is pressed", () => {
    const onSend = jest.fn();
    render(<InputBar {...defaultProps} value="Hello" onSend={onSend} />);
    fireEvent.keyDown(screen.getByRole("textbox"), { key: "Enter" });
    expect(onSend).toHaveBeenCalled();
  });

  it("send button is disabled when isLoading is true even with non-empty value", () => {
    render(<InputBar {...defaultProps} value="Hello" isLoading={true} />);
    const buttons = screen.getAllByRole("button");
    const sendButton = buttons[buttons.length - 1];
    expect(sendButton).toBeDisabled();
  });
});
