import { describe, expect, it } from "vitest";

import { contestUrlData, pascalNames } from "@/lib/constants";
import getFakeContestData from "@/lib/helpers/fakeContestData";

describe("getFakeContestData", () => {
  const data = getFakeContestData();

  it("groups contests by platform", () => {
    const keys = Object.keys(data);

    expect(keys.length).toBeGreaterThan(0);
    for (const key of keys) {
      expect(Array.isArray(data[key])).toBe(true);
    }
  });

  it("builds every contest URL from its platform prefix", () => {
    for (const [key, contests] of Object.entries<any>(data)) {
      for (const contest of contests) {
        expect(
          contest.url.startsWith(
            contestUrlData[key as keyof typeof contestUrlData],
          ),
        ).toBe(true);
      }
    }
  });

  it("names platforms and schedules contests in the future", () => {
    for (const [key, contests] of Object.entries<any>(data)) {
      for (const contest of contests) {
        expect(contest.platform).toBe(
          pascalNames[key as keyof typeof pascalNames],
        );

        const start = new Date(contest.startTime).getTime();
        const end = new Date(contest.endTime).getTime();

        expect(start).toBeGreaterThan(Date.now());
        expect(end - start).toBe(contest.duration * 1000);
      }
    }
  });
});
