import { describe, expect, it, vi } from "vitest";

import { GET as getNotFound } from "@/app/api/[...not_found]/route";
import { GET as get0 } from "@/app/api/(main)/0/route";
import { GET as get1 } from "@/app/api/(main)/1/route";
import { GET as get2 } from "@/app/api/(main)/2/route";
import { GET as get3 } from "@/app/api/(main)/3/route";
import { GET as get4 } from "@/app/api/(main)/4/route";
import { GET as get5 } from "@/app/api/(main)/5/route";
import { GET as get6 } from "@/app/api/(main)/6/route";
import { GET as get7 } from "@/app/api/(main)/7/route";
import { GET as get8 } from "@/app/api/(main)/8/route";
import { GET as getPlatforms } from "@/app/api/platforms/route";
import { GET as getRoot } from "@/app/api/route";
import { GET as getAll } from "@/app/api/(main)/all/route";
import { GET as getAtcoder } from "@/app/api/(main)/atcoder/route";
import { GET as getCodechef } from "@/app/api/(main)/codechef/route";
import { GET as getCodeforces } from "@/app/api/(main)/codeforces/route";
import { GET as getCodeforcesGym } from "@/app/api/(main)/codeforces-gym/route";
import { GET as getHackerearth } from "@/app/api/(main)/hackerearth/route";
import { GET as getHackerrank } from "@/app/api/(main)/hackerrank/route";
import { GET as getLeetcode } from "@/app/api/(main)/leetcode/route";
import { GET as getToph } from "@/app/api/(main)/toph/route";

const getResponseMock = vi.hoisted(() => vi.fn());

vi.mock("@/app/api/default", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/app/api/default")>();
  return { ...actual, getResponse: getResponseMock };
});

getResponseMock.mockImplementation(async (platform: string) => ({
  ok: true,
  requested: platform,
}));

describe("root endpoint", () => {
  it("describes the API", async () => {
    const response = await getRoot();
    const body = await response.json();

    expect(response.status).toBe(200);
    expect(body.ok).toBe(true);
    expect(body.message).toContain("Contest Hive API");
  });
});

describe("platforms endpoint", () => {
  it("lists all supported platforms, including Codeforces GYM", async () => {
    const body = await (await getPlatforms()).json();

    expect(body.data).toEqual([
      "atcoder",
      "codechef",
      "codeforces",
      "codeforces-gym",
      "hackerearth",
      "hackerrank",
      "leetcode",
      "toph",
    ]);
  });

  it("maps every numeric alias to a listed platform", async () => {
    const body = await (await getPlatforms()).json();

    expect(Object.keys(body.alias)).toHaveLength(8);
    expect(body.alias["8"]).toBe("codeforces-gym");

    for (const [alias, platform] of Object.entries<string>(body.alias)) {
      expect(alias).toMatch(/^[1-8]$/);
      expect(body.data).toContain(platform);
    }
  });
});

describe("unknown endpoints", () => {
  it("answers with a 404 JSON error", async () => {
    const response = await getNotFound();

    expect(response.status).toBe(404);
    await expect(response.json()).resolves.toEqual({
      ok: false,
      message: "Endpoint Not Found",
    });
  });
});

describe("platform endpoint and alias", () => {
  const routes: [string, () => Promise<Response>, string][] = [
    ["/api/all", getAll, "all"],
    ["/api/atcoder", getAtcoder, "atcoder"],
    ["/api/codechef", getCodechef, "codechef"],
    ["/api/codeforces", getCodeforces, "codeforces"],
    ["/api/codeforces-gym", getCodeforcesGym, "codeforces-gym"],
    ["/api/hackerearth", getHackerearth, "hackerearth"],
    ["/api/hackerrank", getHackerrank, "hackerrank"],
    ["/api/leetcode", getLeetcode, "leetcode"],
    ["/api/toph", getToph, "toph"],
    ["/api/0", get0, "all"],
    ["/api/1", get1, "atcoder"],
    ["/api/2", get2, "codechef"],
    ["/api/3", get3, "codeforces"],
    ["/api/4", get4, "hackerearth"],
    ["/api/5", get5, "hackerrank"],
    ["/api/6", get6, "leetcode"],
    ["/api/7", get7, "toph"],
    ["/api/8", get8, "codeforces-gym"],
  ];

  it.each(routes)("%s reads %s", async (_path, handler, platform) => {
    const body = await (await handler()).json();

    expect(getResponseMock).toHaveBeenLastCalledWith(platform);
    expect(body).toEqual({ ok: true, requested: platform });
  });
});
