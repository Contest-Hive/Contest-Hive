import { describe, expect, it } from "vitest";

import { getPlatformLogo } from "@/lib/helpers/getPlatformLogo";
import {
  getGoogleCalenderLink,
  getPlatformLogoUrl,
} from "@/lib/helpers/others";
import type { ContestType } from "@/lib/types";

describe("getPlatformLogoUrl", () => {
  it("builds transparent logo paths by default", () => {
    expect(getPlatformLogoUrl("Atcoder")).toBe(
      "/assets/svgs/platforms/transparent/atcoder.svg",
    );
    expect(getPlatformLogoUrl("CodeChef")).toBe(
      "/assets/svgs/platforms/transparent/codechef.svg",
    );
  });

  it("builds solid logo paths when asked", () => {
    expect(getPlatformLogoUrl("CodeChef", false)).toBe(
      "/assets/svgs/platforms/codechef.svg",
    );
  });

  it("maps every Codeforces variant to the Codeforces logo", () => {
    for (const platform of ["Codeforces", "CF GYM", "codeforces-gym", "cf"]) {
      expect(getPlatformLogoUrl(platform)).toBe(
        "/assets/svgs/platforms/transparent/codeforces.svg",
      );
    }
  });
});

describe("getPlatformLogo", () => {
  it("returns a logo element for every supported platform", () => {
    for (const platform of [
      "atcoder",
      "codechef",
      "codeforces",
      "hackerearth",
      "hackerrank",
      "leetcode",
      "toph",
    ]) {
      expect(getPlatformLogo(platform)).toBeTruthy();
    }
  });
});

describe("getGoogleCalenderLink", () => {
  const contest: ContestType = {
    title: "Test Round",
    url: "https://codeforces.com/contest/1",
    startTime: "2030-01-01T10:00:00Z",
    endTime: "2030-01-01T12:00:00Z",
    duration: 7200,
    platform: "Codeforces",
  };

  it("builds a Google Calendar event link", () => {
    const link = getGoogleCalenderLink(contest);
    const url = new URL(link);

    expect(url.origin + url.pathname).toBe(
      "https://calendar.google.com/calendar/u/0/r/eventedit",
    );
  });

  it("passes the title, UTC dates and contest URL", () => {
    const url = new URL(getGoogleCalenderLink(contest));

    expect(url.searchParams.get("text")).toBe("Test Round");
    expect(url.searchParams.get("dates")).toBe(
      "20300101T100000Z/20300101T120000Z",
    );
    expect(url.searchParams.get("location")).toBe(contest.url);
  });

  it("puts the contest details in the description", () => {
    const details = new URL(getGoogleCalenderLink(contest)).searchParams.get(
      "details",
    )!;

    expect(details).toContain("<b>Title        :</b> Test Round");
    expect(details).toContain("<b>Platform     :</b> Codeforces");
    expect(details).toContain("<b>Duration     :</b> 2 hours");
    expect(details).toContain(
      `<b>Contest Link :</b> <a href="${contest.url}">here</a>`,
    );
    expect(details).toContain("contest-hive.vercel.app");
  });
});
