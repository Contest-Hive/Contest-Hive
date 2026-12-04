// @vitest-environment jsdom
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import Hero from "@/components/Hero";

const STORAGE_KEY = "contest-hive-stars";

function mockFetch(payload: unknown) {
  const fetchMock = vi.fn(
    async () => new Response(JSON.stringify(payload), { status: 200 }),
  );
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("Hero", () => {
  it("renders the heading, links and slider", () => {
    mockFetch({ stargazers_count: 10 });

    render(<Hero />);

    expect(screen.getByText("API Docs")).toBeInTheDocument();
    expect(screen.getByText(/View Contests/)).toBeInTheDocument();
    expect(screen.getAllByRole("link").length).toBeGreaterThan(0);
  });

  it("shows the fetched star count and caches it", async () => {
    mockFetch({ stargazers_count: 1234 });

    render(<Hero />);

    await waitFor(() =>
      expect(screen.getByText("1234")).toBeInTheDocument(),
    );
    expect(localStorage.getItem(STORAGE_KEY)).toBe("1234");
  });

  it("shows the cached star count before the request resolves", () => {
    localStorage.setItem(STORAGE_KEY, "42");
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {})),
    );

    render(<Hero />);

    expect(screen.getByText("42")).toBeInTheDocument();
  });

  it("ignores a response without a numeric star count", async () => {
    // Regression: a rate-limited GitHub response used to cache "undefined"
    // and render NaN.
    mockFetch({ message: "API rate limit exceeded" });

    render(<Hero />);

    await waitFor(() => expect(screen.getByText("•")).toBeInTheDocument());
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("ignores a corrupted cached count", () => {
    localStorage.setItem(STORAGE_KEY, "undefined");
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {})),
    );

    render(<Hero />);

    expect(screen.getByText("•")).toBeInTheDocument();
  });
});
