import { describe, expect, it, vi } from "vitest";

import { getResponse, JsonResponse } from "@/app/api/default";

const API_ROOT =
  "https://raw.githubusercontent.com/Contest-Hive/__contest-hive-backend/cache/cache/Data";

function mockFetch(payload: unknown) {
  const fetchMock = vi.fn(
    async (_url: string, _init?: RequestInit) =>
      new Response(JSON.stringify(payload), { status: 200 }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

const FUTURE = "2030-01-01T10:00:00Z";
const PAST = "2020-01-01T10:00:00Z";

describe("getResponse for one platform", () => {
  it("fetches the platform cache file", async () => {
    const fetchMock = mockFetch({ ok: true, data: [] });

    await getResponse("atcoder");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(`${API_ROOT}/atcoder.json`, {
      cache: "no-store",
    });
  });

  it("normalizes compressed contests into full objects", async () => {
    mockFetch({
      ok: true,
      lastUpdated: "2024-06-01T00:00:00Z",
      data: [["Future Round", "abc400", FUTURE, 6000]],
    });

    const data = await getResponse("atcoder");

    expect(data.lastUpdated).toBe("2024-06-01T00:00:00Z");
    expect(data.data).toEqual([
      {
        title: "Future Round",
        url: "https://atcoder.jp/contests/abc400",
        startTime: FUTURE,
        endTime: "2030-01-01T11:40:00Z",
        duration: 6000,
        platform: "Atcoder",
      },
    ]);
  });

  it("drops contests that have already started", async () => {
    // Regression: the filter used to read `contest.start` (undefined) from the
    // [title, url, startTime, duration] tuples, so nothing was ever filtered.
    mockFetch({
      ok: true,
      lastUpdated: "2024-06-01T00:00:00Z",
      data: [
        ["Old Round", "old1", PAST, 3600],
        ["Future Round", "abc400", FUTURE, 6000],
      ],
    });

    const data = await getResponse("atcoder");

    expect(data.data).toHaveLength(1);
    expect(data.data[0].title).toBe("Future Round");
  });

  it("uses the platform URL prefix and display name", async () => {
    mockFetch({ ok: true, data: [["Gym Round", "1234", FUTURE, 7200]] });

    const data = await getResponse("codeforces-gym");

    expect(data.data[0]).toMatchObject({
      url: "https://codeforces.com/gym/1234",
      platform: "CF GYM",
    });
  });
});

describe("getResponse for all platforms", () => {
  it("fetches all.json and keeps the grouping", async () => {
    const fetchMock = mockFetch({
      ok: true,
      lastUpdated: "2024-06-01T00:00:00Z",
      data: {
        atcoder: [["Future Round", "abc400", FUTURE, 6000]],
        "codeforces-gym": [["Gym Round", "1234", FUTURE, 7200]],
      },
    });

    const data = await getResponse("all");

    expect(fetchMock.mock.calls[0][0]).toBe(`${API_ROOT}/all.json`);
    expect(data.data.atcoder[0]).toMatchObject({
      title: "Future Round",
      url: "https://atcoder.jp/contests/abc400",
      platform: "Atcoder",
    });
    expect(data.data["codeforces-gym"][0]).toMatchObject({
      title: "Gym Round",
      platform: "CF GYM",
    });
  });

  it("drops contests that have already started in every group", async () => {
    mockFetch({
      ok: true,
      data: {
        atcoder: [["Old Round", "old1", PAST, 3600]],
        codeforces: [["Old Round", "1", PAST, 3600]],
        codechef: [["Future Round", "START1", FUTURE, 7200]],
      },
    });

    const data = await getResponse("all");

    expect(data.data.atcoder).toEqual([]);
    expect(data.data.codeforces).toEqual([]);
    expect(data.data.codechef).toHaveLength(1);
  });
});

describe("JsonResponse", () => {
  it("serializes pretty JSON with CORS headers", async () => {
    const response = await JsonResponse({ ok: true });

    expect(response.status).toBe(200);
    expect(response.headers.get("Access-Control-Allow-Origin")).toBe("*");
    expect(response.headers.get("Access-Control-Allow-Headers")).toBe("*");
    expect(await response.text()).toBe(
      JSON.stringify({ ok: true }, null, 2),
    );
  });

  it("returns a parseable JSON body", async () => {
    const response = await JsonResponse({ ok: false, message: "nope" });

    await expect(response.json()).resolves.toEqual({
      ok: false,
      message: "nope",
    });
  });

  it("honours a custom status code", async () => {
    const response = await JsonResponse({ ok: false }, 404);

    expect(response.status).toBe(404);
  });
});
