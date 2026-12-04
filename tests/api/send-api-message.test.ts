import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  resetTestHeaders,
  setTestHeaders,
} from "../stubs/next-headers";

const sendToAuthorMock = vi.hoisted(() => vi.fn());

vi.mock("@/server/sendMessage", () => ({ default: sendToAuthorMock }));

import sendAPImessage from "@/server/sendAPImessage";

beforeEach(() => {
  sendToAuthorMock.mockReset();
  sendToAuthorMock.mockResolvedValue({
    ok: true,
    message: "Message sent successfully!",
    description: "Thanks for your feedback.",
  });
});

afterEach(() => {
  resetTestHeaders();
});

describe("sendAPImessage", () => {
  it("forwards the message and returns the sender result", async () => {
    setTestHeaders({});

    const result = await sendAPImessage("me@example.com", "hello");

    expect(sendToAuthorMock).toHaveBeenCalledWith(
      "me@example.com",
      "hello",
      "127.0.0.1",
    );
    expect(result).toMatchObject({ ok: true });
  });

  it("uses the first address from x-forwarded-for", async () => {
    // Regression: only x-real-ip was read, so proxied requests all looked
    // like they came from 127.0.0.1.
    setTestHeaders({
      "x-forwarded-for": " 1.2.3.4 , 5.6.7.8",
      "x-real-ip": "9.9.9.9",
    });

    await sendAPImessage("me@example.com", "hello");

    expect(sendToAuthorMock).toHaveBeenCalledWith(
      "me@example.com",
      "hello",
      "1.2.3.4",
    );
  });

  it("falls back to x-real-ip", async () => {
    setTestHeaders({ "x-real-ip": "9.9.9.9" });

    await sendAPImessage("me@example.com", "hello");

    expect(sendToAuthorMock).toHaveBeenCalledWith(
      "me@example.com",
      "hello",
      "9.9.9.9",
    );
  });
});
