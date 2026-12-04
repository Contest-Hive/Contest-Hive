// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";

import ShortcutModal from "@/components/ShortcutModal";

const getTrigger = () =>
  screen.getByRole("button", { name: /shortcuts/i });

describe("ShortcutModal", () => {
  it("keeps the shortcuts button visible on desktop", () => {
    render(<ShortcutModal />);

    const trigger = getTrigger();

    // Regression: `md:fixed hidden` left `hidden` winning at every
    // breakpoint, so the button was never visible.
    expect(trigger.className).toContain("md:flex");
    expect(trigger.className).toContain("hidden");
  });

  it("opens from the button and lists shortcut groups", async () => {
    const user = userEvent.setup();
    render(<ShortcutModal />);

    await user.click(getTrigger());

    expect(screen.getByText("Navigation")).toBeInTheDocument();
    expect(screen.getByText("Contests & Interface")).toBeInTheDocument();
    expect(screen.getByText("Contact Box")).toBeInTheDocument();
    expect(screen.getByText("System")).toBeInTheDocument();
    expect(screen.getByText("Don't leave your keyboard")).toBeInTheDocument();
    expect(screen.getByText(/Ctrl \+ K/)).toBeInTheDocument();
  });

  it("opens with the / shortcut", async () => {
    render(<ShortcutModal />);

    fireEvent.keyDown(document, { key: "/" });

    await waitFor(() =>
      expect(screen.getByText("Navigation")).toBeInTheDocument(),
    );
  });

  it("closes with Escape", async () => {
    const user = userEvent.setup();
    render(<ShortcutModal />);

    await user.click(getTrigger());
    expect(screen.getByText("Navigation")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() =>
      expect(screen.queryByText("Navigation")).not.toBeInTheDocument(),
    );
  });
});
