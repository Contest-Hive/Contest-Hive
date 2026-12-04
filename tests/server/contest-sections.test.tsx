import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getAllContestData: vi.fn(),
  getLastUpdatedTime: vi.fn(),
}));

vi.mock("@/lib/helpers/server", () => ({
  getAllContestData: mocks.getAllContestData,
  getLastUpdatedTime: mocks.getLastUpdatedTime,
}));

import Focused, { metadata as focusedMetadata } from "@/app/focused/page";
import FocusedPage from "@/app/focused/components/FocusedPage";
import ContestSection from "@/components/ContestSection";
import CompressedContestTable from "@/components/CompressedContestTable";
import type { ContestType } from "@/lib/types";

const CONTESTS: ContestType[] = [
  {
    title: "AtCoder Beginner Contest 400",
    url: "https://atcoder.jp/contests/abc400",
    startTime: "2030-01-01T10:00:00Z",
    endTime: "2030-01-01T11:40:00Z",
    duration: 6000,
    platform: "Atcoder",
  },
];

const LAST_UPDATED = "2026-12-04T13:15:41Z";

describe("ContestSection", () => {
  it("passes the contest data and update time to the table", async () => {
    mocks.getAllContestData.mockResolvedValue(CONTESTS);
    mocks.getLastUpdatedTime.mockResolvedValue(LAST_UPDATED);

    const element = await ContestSection();

    expect(element.type).toBe(CompressedContestTable);
    expect(element.props).toMatchObject({
      contestData: CONTESTS,
      lastUpdated: LAST_UPDATED,
    });
  });
});

describe("Focused page", () => {
  it("loads the same data for the focused view", async () => {
    mocks.getAllContestData.mockResolvedValue(CONTESTS);
    mocks.getLastUpdatedTime.mockResolvedValue(LAST_UPDATED);

    const element = await Focused();

    expect(element.type).toBe(FocusedPage);
    expect(element.props).toMatchObject({
      contestData: CONTESTS,
      lastUpdated: LAST_UPDATED,
    });
  });

  it("has page metadata", () => {
    expect(focusedMetadata.title).toContain("Focused Mode");
    expect(focusedMetadata.description).toContain("focused mode");
  });
});
