// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import useLocalStorage from "@/hooks/useLocalStorage";

type Setter = (value: any) => void;

const setterOf = (hook: ReturnType<typeof renderHook<any, any>>) =>
  hook.result.current[1] as Setter;

describe("useLocalStorage", () => {
  it("returns the initial value and persists it", () => {
    const { result } = renderHook(() => useLocalStorage("count", 1));

    expect(result.current[0]).toBe(1);
    expect(localStorage.getItem("count")).toBe("1");
  });

  it("reads a value that was stored earlier", () => {
    localStorage.setItem("stored", JSON.stringify("x"));

    const { result } = renderHook(() => useLocalStorage("stored", "default"));

    expect(result.current[0]).toBe("x");
  });

  it("stores strings as JSON so they round-trip", () => {
    const hook = renderHook(() => useLocalStorage("per-page", "5"));

    act(() => setterOf(hook)("10"));

    expect(hook.result.current[0]).toBe("10");
    expect(localStorage.getItem("per-page")).toBe('"10"');
  });

  it("supports functional updates", () => {
    const hook = renderHook(() => useLocalStorage("count", 1));

    act(() => setterOf(hook)((value: number) => value + 1));

    expect(hook.result.current[0]).toBe(2);
    expect(localStorage.getItem("count")).toBe("2");
  });

  it("removes the key when set to null", () => {
    const hook = renderHook(() => useLocalStorage("count", 1));

    act(() => setterOf(hook)(null));

    expect(hook.result.current[0]).toBe(1);
    expect(localStorage.getItem("count")).toBeNull();
  });

  it("keeps several components in sync through storage events", () => {
    const first = renderHook(() => useLocalStorage("shared", "a"));
    const second = renderHook(() => useLocalStorage("shared", "a"));

    act(() => setterOf(first)("b"));

    expect(first.result.current[0]).toBe("b");
    expect(second.result.current[0]).toBe("b");
  });
});
