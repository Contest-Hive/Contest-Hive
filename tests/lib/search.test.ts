import { describe, expect, it } from "vitest";

import SearchText from "@/lib/helpers/search";

describe("SearchText", () => {
  it("matches an empty query against anything", () => {
    expect(SearchText("AtCoder Beginner Contest 400", "")).toBe(true);
  });

  it("ignores case", () => {
    expect(SearchText("Codeforces Round 954", "CODEFORCES")).toBe(true);
    expect(SearchText("atcoder", "AtCoder")).toBe(true);
  });

  it("ignores punctuation and repeated spaces", () => {
    expect(
      SearchText("Codeforces Round 954 (Div. 3)", "div 3"),
    ).toBe(true);
    expect(SearchText("AtCoder   Beginner Contest", "beginner")).toBe(true);
  });

  it("searches the platform text too", () => {
    expect(SearchText("abc  atcoder", "atcoder")).toBe(true);
    expect(SearchText("abc  atcoder", "codeforces")).toBe(false);
  });

  it("rejects text that is not there", () => {
    expect(SearchText("AtCoder Beginner Contest", "codeforces")).toBe(false);
  });
});
