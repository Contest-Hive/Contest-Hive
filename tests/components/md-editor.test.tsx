// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

const sendMock = vi.hoisted(() => vi.fn());

vi.mock("@/server/sendAPImessage", () => ({ default: sendMock }));

import MdEditor from "@/components/sub/MdEditor";

const MESSAGE = "Hello **world**";

const getMessageBox = () =>
  screen.getByPlaceholderText(/type your message/i);

beforeEach(() => {
  sendMock.mockReset();
  sendMock.mockResolvedValue({
    ok: true,
    message: "Message sent successfully!",
    description: "Thanks for your feedback.",
  });
});

describe("MdEditor", () => {
  it("disables sending until there is a message", () => {
    render(<MdEditor />);

    expect(
      screen.getByRole("button", { name: /send message/i }),
    ).toBeDisabled();
  });

  it("sends the message, the optional email and clears the form", async () => {
    const user = userEvent.setup();
    render(<MdEditor />);

    await user.type(screen.getByLabelText(/email/i), "me@example.com");
    await user.type(getMessageBox(), MESSAGE);
    await user.click(screen.getByRole("button", { name: /send message/i }));

    await waitFor(() =>
      expect(sendMock).toHaveBeenCalledWith("me@example.com", MESSAGE),
    );
    await waitFor(() => expect(getMessageBox()).toHaveValue(""));
  });

  it("sends with Ctrl + Enter", async () => {
    const user = userEvent.setup();
    render(<MdEditor />);

    await user.type(getMessageBox(), MESSAGE);
    fireEvent.keyDown(getMessageBox(), {
      key: "Enter",
      ctrlKey: true,
    });

    await waitFor(() =>
      expect(sendMock).toHaveBeenCalledWith("", MESSAGE),
    );
  });

  it("warns about an invalid email only after leaving the field", async () => {
    const user = userEvent.setup();
    render(<MdEditor />);

    const email = screen.getByLabelText(/email/i);

    await user.type(email, "abc");
    expect(screen.getByText(/your email is not valid/i)).toHaveClass("hidden");

    await user.tab();
    expect(screen.getByText(/your email is not valid/i)).toHaveClass(
      "visible",
    );
  });

  it("accepts a valid email without the warning", async () => {
    const user = userEvent.setup();
    render(<MdEditor />);

    const email = screen.getByLabelText(/email/i);

    await user.type(email, "me@example.com");
    await user.tab();

    expect(screen.getByText(/your email is not valid/i)).toHaveClass("hidden");
  });

  it("previews the markdown with Alt + P and returns with Alt + E", async () => {
    const user = userEvent.setup();
    render(<MdEditor />);

    await user.type(getMessageBox(), MESSAGE);

    fireEvent.keyDown(document, { key: "p", altKey: true });

    await waitFor(() =>
      expect(screen.getByText("world")).toBeInTheDocument(),
    );
    expect(screen.getByText("None given, none taken.")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "e", altKey: true });

    await waitFor(() => expect(getMessageBox()).toBeInTheDocument());
  });
});
