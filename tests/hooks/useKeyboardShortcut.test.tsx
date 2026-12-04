// @vitest-environment jsdom
import { fireEvent, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import useKeyboardShortcut from "@/hooks/useKeyboardShortcut";

const press = (init: KeyboardEventInit, target: EventTarget = window) =>
  fireEvent.keyDown(target as any, init);

describe("useKeyboardShortcut", () => {
  it("runs the action for the matching key only", () => {
    const action = vi.fn();
    renderHook(() => useKeyboardShortcut([{ key: "f", action }]));

    press({ key: "f" });
    expect(action).toHaveBeenCalledTimes(1);

    press({ key: "x" });
    expect(action).toHaveBeenCalledTimes(1);
  });

  it("matches keys case-insensitively", () => {
    const action = vi.fn();
    renderHook(() => useKeyboardShortcut([{ key: "f", action }]));

    press({ key: "F" });

    expect(action).toHaveBeenCalledTimes(1);
  });

  it("requires the listed modifiers", () => {
    const action = vi.fn();
    renderHook(() => useKeyboardShortcut([{ key: "ctrl+.", action }]));

    press({ key: "." });
    expect(action).not.toHaveBeenCalled();

    press({ key: ".", ctrlKey: true });
    expect(action).toHaveBeenCalledTimes(1);
  });

  it("supports shift and alt combinations", () => {
    const shift = vi.fn();
    const alt = vi.fn();
    renderHook(() =>
      useKeyboardShortcut([
        { key: "shift+s", action: shift },
        { key: "alt+t", action: alt },
      ]),
    );

    press({ key: "s" });
    expect(shift).not.toHaveBeenCalled();
    press({ key: "s", shiftKey: true });
    expect(shift).toHaveBeenCalledTimes(1);

    press({ key: "t" });
    expect(alt).not.toHaveBeenCalled();
    press({ key: "t", altKey: true });
    expect(alt).toHaveBeenCalledTimes(1);
  });

  it("ignores typing inside inputs unless runOnInput is set", () => {
    const action = vi.fn();
    const runOnInput = vi.fn();

    renderHook(() =>
      useKeyboardShortcut([
        { key: "f", action },
        { key: "g", action: runOnInput, runOnInput: true },
      ]),
    );

    const input = document.createElement("input");
    document.body.appendChild(input);

    press({ key: "f" }, input);
    press({ key: "g" }, input);

    expect(action).not.toHaveBeenCalled();
    expect(runOnInput).toHaveBeenCalledTimes(1);

    input.remove();
  });

  it("prevents the browser default only for a match", () => {
    const action = vi.fn();
    renderHook(() => useKeyboardShortcut([{ key: "f", action }]));

    const matched = new KeyboardEvent("keydown", {
      key: "f",
      cancelable: true,
    });
    window.dispatchEvent(matched);
    expect(matched.defaultPrevented).toBe(true);

    const unmatched = new KeyboardEvent("keydown", {
      key: "x",
      cancelable: true,
    });
    window.dispatchEvent(unmatched);
    expect(unmatched.defaultPrevented).toBe(false);
  });
});
