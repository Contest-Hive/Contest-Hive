// @vitest-environment jsdom
import { fireEvent, render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const nav = vi.hoisted(() => ({
  push: vi.fn(),
  back: vi.fn(),
  pathname: "/about",
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: nav.push, back: nav.back }),
  usePathname: () => nav.pathname,
}));

import GlobalShortcuts from "@/components/GlobalShortcuts";

beforeEach(() => {
  nav.push.mockReset();
  nav.back.mockReset();
  nav.pathname = "/about";
});

describe("GlobalShortcuts", () => {
  it("navigates to the focused page with f", () => {
    render(<GlobalShortcuts />);

    fireEvent.keyDown(document, { key: "f" });

    expect(nav.push).toHaveBeenCalledWith("/focused");
  });

  it("navigates home with h", () => {
    render(<GlobalShortcuts />);

    fireEvent.keyDown(document, { key: "h" });

    expect(nav.push).toHaveBeenCalledWith("/");
  });

  it("goes back with Backspace outside the home page", () => {
    render(<GlobalShortcuts />);

    fireEvent.keyDown(document, { key: "Backspace" });

    expect(nav.back).toHaveBeenCalledTimes(1);
  });

  it("stays on the home page when Backspace is pressed", () => {
    nav.pathname = "/";
    render(<GlobalShortcuts />);

    fireEvent.keyDown(document, { key: "Backspace" });

    expect(nav.back).not.toHaveBeenCalled();
  });

  it("goes home from anywhere with Ctrl + Backspace", () => {
    render(<GlobalShortcuts />);

    fireEvent.keyDown(document, { key: "Backspace", ctrlKey: true });

    expect(nav.push).toHaveBeenCalledWith("/");
  });

  it("blurs the focused element with Escape", () => {
    render(<GlobalShortcuts />);

    const input = document.createElement("input");
    document.body.appendChild(input);
    input.focus();
    expect(document.activeElement).toBe(input);

    fireEvent.keyDown(input, { key: "Escape" });

    expect(document.activeElement).not.toBe(input);
    input.remove();
  });
});
