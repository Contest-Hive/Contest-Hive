import { describe, expect, it, vi } from "vitest";

import {
  cn,
  escapeHTML,
  formatNumber,
  isValidEmailOrEmpty,
  randomInt,
  sleep,
  trimString,
} from "@/lib/utils";

describe("cn", () => {
  it("joins classes and lets later Tailwind classes win", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("text-sm", false && "hidden", null, undefined, "font-bold")).toBe(
      "text-sm font-bold",
    );
  });
});

describe("trimString", () => {
  it("returns short strings untouched", () => {
    expect(trimString("abc", 5)).toBe("abc");
    expect(trimString("abcde", 5)).toBe("abcde");
  });

  it("truncates long strings with an ellipsis", () => {
    expect(trimString("abcdefghij", 5)).toBe("ab...");
    expect(trimString("abcdefghij", 5)).toHaveLength(5);
  });
});

describe("formatNumber", () => {
  it("formats numbers compactly", () => {
    expect(formatNumber(0)).toBe("0");
    expect(formatNumber(999)).toBe("999");
    expect(formatNumber(1234)).toBe("1.2K");
    expect(formatNumber(1500000)).toBe("1.5M");
  });
});

describe("randomInt", () => {
  it("returns an integer above num and at most 2 * num", () => {
    for (const random of [0, 0.25, 0.5, 0.9999]) {
      vi.spyOn(Math, "random").mockReturnValue(random);
      const value = randomInt(10);

      expect(Number.isInteger(value)).toBe(true);
      expect(value).toBeGreaterThanOrEqual(10);
      expect(value).toBeLessThanOrEqual(20);
    }
  });

  it("defaults to 100", () => {
    vi.spyOn(Math, "random").mockReturnValue(0.5);
    expect(randomInt()).toBe(150);
  });
});

describe("sleep", () => {
  it("resolves after the timer", async () => {
    await expect(sleep(0)).resolves.toBeUndefined();
  });
});

describe("escapeHTML", () => {
  it("escapes every HTML-sensitive character", () => {
    expect(escapeHTML(`<a href="x">Tom & Jerry's</a>`)).toBe(
      "&lt;a href=&quot;x&quot;&gt;Tom &amp; Jerry&#39;s&lt;/a&gt;",
    );
  });

  it("leaves plain text alone", () => {
    expect(escapeHTML("hello world")).toBe("hello world");
  });
});

describe("isValidEmailOrEmpty", () => {
  it("accepts empty and whitespace-only values", () => {
    expect(isValidEmailOrEmpty("")).toBe(true);
    expect(isValidEmailOrEmpty("   ")).toBe(true);
  });

  it("accepts valid emails", () => {
    expect(isValidEmailOrEmpty("meow@gmail.com")).toBe(true);
    expect(isValidEmailOrEmpty("a.b+c@sub.example.co")).toBe(true);
    expect(isValidEmailOrEmpty("  meow@gmail.com  ")).toBe(true);
  });

  it("rejects invalid emails", () => {
    expect(isValidEmailOrEmpty("abc")).toBe(false);
    expect(isValidEmailOrEmpty("a@b")).toBe(false);
    expect(isValidEmailOrEmpty("a@b.c")).toBe(false);
    expect(isValidEmailOrEmpty("a b@c.com")).toBe(false);
    expect(isValidEmailOrEmpty("@example.com")).toBe(false);
  });
});
