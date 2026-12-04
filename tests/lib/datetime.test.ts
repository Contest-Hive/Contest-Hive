import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  getEncodedDate,
  getEndTime,
  getRandomISOTime,
  getSecondsDifferencesFromCurrentTime,
  getUserTimezone,
  IsoTimeToLocalTime,
  secondsToReadableTime,
  secondsToShortReadableTime,
  timeToReadableTime,
} from "@/lib/helpers/datetime";

/** Builds an ISO string whose *local* components are exactly the ones given. */
const localIso = (
  year: number,
  month: number,
  day: number,
  hours: number,
  minutes: number,
  seconds: number,
) => new Date(year, month, day, hours, minutes, seconds).toISOString();

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2024-06-01T00:00:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
});

describe("secondsToReadableTime", () => {
  it("returns a placeholder for zero/negative input", () => {
    expect(secondsToReadableTime(0)).toBe("-1 second");
  });

  it("uses singulars and plurals", () => {
    expect(secondsToReadableTime(1)).toBe("1 second");
    expect(secondsToReadableTime(2)).toBe("2 seconds");
    expect(secondsToReadableTime(60)).toBe("1 minute");
    expect(secondsToReadableTime(120)).toBe("2 minutes");
    expect(secondsToReadableTime(3600)).toBe("1 hour");
    expect(secondsToReadableTime(7200)).toBe("2 hours");
    expect(secondsToReadableTime(86400)).toBe("1 day");
    expect(secondsToReadableTime(172800)).toBe("2 days");
  });

  it("combines every unit", () => {
    expect(secondsToReadableTime(3661)).toBe("1 hour 1 minute 1 second");
    expect(secondsToReadableTime(90061)).toBe(
      "1 day 1 hour 1 minute 1 second",
    );
    expect(secondsToReadableTime(150)).toBe("2 minutes 30 seconds");
  });
});

describe("secondsToShortReadableTime", () => {
  it("returns a placeholder for zero input", () => {
    expect(secondsToShortReadableTime(0)).toBe("-1s");
  });

  it("omits seconds unless asked", () => {
    expect(secondsToShortReadableTime(60)).toBe("1m");
    expect(secondsToShortReadableTime(3661)).toBe("1h 1m");
    expect(secondsToShortReadableTime(86400)).toBe("1d");
  });

  it("appends seconds without extra whitespace", () => {
    // Regression: the seconds suffix used to add a second space, producing
    // "1h 1m  1s", and a leading space for sub-minute durations.
    expect(secondsToShortReadableTime(3661, true)).toBe("1h 1m 1s");
    expect(secondsToShortReadableTime(45, true)).toBe("45s");
    expect(secondsToShortReadableTime(120, true)).toBe("2m 0s");
    expect(secondsToShortReadableTime(86400, true)).toBe("1d 0s");

    for (const value of [45, 3661, 90061]) {
      const label = secondsToShortReadableTime(value, true);

      expect(label).not.toContain("  ");
      expect(label.startsWith(" ")).toBe(false);
    }
  });
});

describe("getSecondsDifferencesFromCurrentTime", () => {
  it("computes whole seconds against the current time", () => {
    expect(getSecondsDifferencesFromCurrentTime("2024-06-01T00:01:00Z")).toBe(60);
    expect(getSecondsDifferencesFromCurrentTime("2024-05-31T23:59:00Z")).toBe(
      -60,
    );
  });
});

describe("timeToReadableTime", () => {
  it("marks contests that already began as started", () => {
    expect(timeToReadableTime("2024-05-31T23:00:00Z")).toBe("Started");
    expect(timeToReadableTime("2024-06-01T00:00:00Z")).toBe("Started");
  });

  it("shows a short countdown for future contests", () => {
    expect(timeToReadableTime("2024-06-01T00:01:30Z")).toBe("1m 30s");
    expect(timeToReadableTime("2024-06-01T02:00:00Z")).toBe("2h 0s");
  });
});

describe("IsoTimeToLocalTime", () => {
  it("formats the date and 12-hour time with an ordinal suffix", () => {
    expect(IsoTimeToLocalTime(localIso(2024, 0, 1, 13, 5, 9))).toBe(
      "1st January at 01:05:09 PM",
    );
    expect(IsoTimeToLocalTime(localIso(2024, 0, 2, 0, 0, 0))).toBe(
      "2nd January at 12:00:00 AM",
    );
    expect(IsoTimeToLocalTime(localIso(2024, 0, 3, 12, 0, 0))).toBe(
      "3rd January at 12:00:00 PM",
    );
  });

  it("picks the right ordinal suffix for every case", () => {
    const expected: Record<number, string> = {
      4: "4th",
      11: "11th",
      12: "12th",
      13: "13th",
      21: "21st",
      22: "22nd",
      23: "23rd",
      31: "31st",
    };

    for (const [day, suffix] of Object.entries(expected)) {
      expect(IsoTimeToLocalTime(localIso(2024, 0, Number(day), 9, 0, 0))).toBe(
        `${suffix} January at 09:00:00 AM`,
      );
    }
  });

  it("can add the year and use 24-hour time", () => {
    expect(IsoTimeToLocalTime(localIso(2024, 0, 1, 13, 5, 9), true)).toBe(
      "1st January, 2024 at 01:05:09 PM",
    );
    expect(IsoTimeToLocalTime(localIso(2024, 0, 1, 13, 5, 9), false, false)).toBe(
      "1st January at 13:05:09",
    );
  });
});

describe("getEndTime", () => {
  it("adds the duration to the start time", () => {
    expect(getEndTime("2024-01-01T00:00:00Z", 5400)).toBe(
      "2024-01-01T01:30:00Z",
    );
  });

  it("handles crossing midnight", () => {
    expect(getEndTime("2024-01-01T23:30:00Z", 3600)).toBe(
      "2024-01-02T00:30:00Z",
    );
  });
});

describe("getRandomISOTime", () => {
  it("returns a valid future UTC timestamp", () => {
    const random = getRandomISOTime();

    expect(random.endsWith("Z")).toBe(true);
    expect(new Date(random).getTime()).toBeGreaterThan(Date.now());
    expect(new Date(random).getTime()).toBeLessThanOrEqual(
      Date.now() + 2 * 134902 * 1000,
    );
  });
});

describe("getEncodedDate", () => {
  it("encodes UTC timestamps", () => {
    expect(getEncodedDate("2024-01-01T00:00:00Z")).toBe("20240101T000000Z");
    expect(getEncodedDate("2024-11-23T14:35:59Z")).toBe("20241123T143559Z");
  });

  it("encodes local timestamps using local components", () => {
    expect(getEncodedDate("2024-03-04T05:06:07")).toBe("20240304T050607");
  });
});

describe("getUserTimezone", () => {
  it("returns a non-empty label", () => {
    const timezone = getUserTimezone();

    expect(typeof timezone).toBe("string");
    expect(timezone.length).toBeGreaterThan(0);
  });
});
