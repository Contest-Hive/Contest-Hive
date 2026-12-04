import { beforeEach, describe, expect, it, vi } from "vitest";

const ROW = {
  api: 1,
  page: 2,
  total: 3,
  past24: 4,
  past24api: 5,
  past24page: 6,
};

/** Re-imports the module so it picks up the stubbed environment variables. */
async function importStatsClient() {
  vi.resetModules();
  return await import("@/lib/stats-client");
}

beforeEach(() => {
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
  vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
});

describe("stats without configuration", () => {
  it("reports itself as disabled", async () => {
    const { isStatsConfigured } = await importStatsClient();

    expect(isStatsConfigured).toBe(false);
  });

  it("warns and resolves null instead of calling the API", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const { bumpStats } = await importStatsClient();

    await expect(bumpStats("page")).resolves.toBeNull();
    expect(warn).toHaveBeenCalled();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("stats with configuration", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");
  });

  it("reports itself as enabled", async () => {
    const { isStatsConfigured } = await importStatsClient();

    expect(isStatsConfigured).toBe(true);
  });

  it("posts the counter kind to bump_stats and returns the fresh row", async () => {
    const fetchMock = vi.fn(
      async (_url: string, _init?: RequestInit) =>
        new Response(JSON.stringify([ROW]), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const { bumpStats } = await importStatsClient();

    await expect(bumpStats("api")).resolves.toEqual(ROW);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0];

    expect(url).toBe("https://example.supabase.co/rest/v1/rpc/bump_stats");
    expect(init).toMatchObject({ method: "POST", cache: "no-store" });
    expect(JSON.parse(String(init!.body))).toEqual({ p_kind: "api" });
    expect((init!.headers as Record<string, string>).apikey).toBe("anon-key");
    expect((init!.headers as Record<string, string>).Authorization).toBe(
      "Bearer anon-key",
    );
  });

  it("accepts an object response as well as an array", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify(ROW), { status: 200 })),
    );

    const { bumpStats } = await importStatsClient();

    await expect(bumpStats("page")).resolves.toEqual(ROW);
  });

  it("throws with the status and body when the request fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response("boom", { status: 500 })),
    );

    const { bumpStats } = await importStatsClient();

    await expect(bumpStats("page")).rejects.toThrow(
      "bump_stats failed (500): boom",
    );
  });
});
