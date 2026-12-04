import { describe, expect, it, vi } from "vitest";

const API_URL =
  "https://api.telegram.org/botTOKEN/sendMessage?chat_id=123&thread_id=9";

/** Re-imports the module so it reads the stubbed URL environment variable. */
async function importSendMessage(url: string | undefined) {
  vi.resetModules();
  vi.stubEnv("URL", url ?? "");

  return (await import("@/server/sendMessage")).default;
}

function mockFetch(payload: unknown, status = 200) {
  const fetchMock = vi.fn(
    async (_url: string, _init?: RequestInit) =>
      new Response(JSON.stringify(payload), { status }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("sendToAuthor without configuration", () => {
  it("fails gracefully instead of throwing", async () => {
    const send = await importSendMessage(undefined);
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);

    const result = await send("me@example.com", "hello", "1.2.3.4");

    expect(result).toMatchObject({ ok: false, status_code: 500 });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("sendToAuthor with configuration", () => {
  it("posts to the Telegram endpoint with escaped content", async () => {
    const fetchMock = mockFetch({ ok: true });
    const send = await importSendMessage(API_URL);

    const result = await send("<me@example.com>", "<b>hi</b> & 'bye'", "1.2.3.4");

    expect(result).toMatchObject({
      ok: true,
      status_code: 200,
      message: "Message sent successfully!",
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const [url, init] = fetchMock.mock.calls[0];
    const body = JSON.parse(String(init!.body));

    expect(url).toBe("https://api.telegram.org/botTOKEN/sendMessage");
    expect(init!.method).toBe("POST");
    expect(init!.headers).toEqual({ "Content-Type": "application/json" });
    expect(body).toMatchObject({
      chat_id: "123",
      thread_id: "9",
      parse_mode: "HTML",
    });
    expect(body.text).toContain("New message from 1.2.3.4");
    expect(body.text).toContain("&lt;me@example.com&gt;");
    expect(body.text).toContain("&lt;b&gt;hi&lt;/b&gt; &amp; &#39;bye&#39;");
  });

  it("reports a rejected message from Telegram", async () => {
    mockFetch({ ok: false });
    const send = await importSendMessage(API_URL);

    const result = await send("me@example.com", "hello", "1.2.3.4");

    expect(result).toMatchObject({
      ok: false,
      status_code: 400,
      message: "Message wasn't sent!",
    });
  });

  it("reports a network failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => {
        throw new Error("offline");
      }),
    );
    const send = await importSendMessage(API_URL);

    const result = await send("me@example.com", "hello", "1.2.3.4");

    expect(result).toMatchObject({
      ok: false,
      status_code: 500,
      message: "Something went wrong.",
    });
  });
});
