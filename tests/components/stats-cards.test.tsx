// @vitest-environment jsdom
import { render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const bumpStatsMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/stats-client", () => ({ bumpStats: bumpStatsMock }));

import StatsCards from "@/components/StatsCards";

beforeEach(() => {
  bumpStatsMock.mockReset();
});

describe("StatsCards", () => {
  it("counts one page view per mount", () => {
    bumpStatsMock.mockResolvedValue(null);

    render(<StatsCards />);

    expect(bumpStatsMock).toHaveBeenCalledTimes(1);
    expect(bumpStatsMock).toHaveBeenCalledWith("page");
  });

  it("renders the three counters", async () => {
    bumpStatsMock.mockResolvedValue({
      api: 1500000,
      page: 2500,
      total: 0,
      past24: 0,
      past24api: 0,
      past24page: 42,
    });

    render(<StatsCards />);

    // ResponsiveTooltip renders its children once for desktop and once for
    // mobile, so each value can appear more than once in the DOM.
    await waitFor(() =>
      expect(screen.getAllByText("1.5M").length).toBeGreaterThan(0),
    );
    expect(screen.getAllByText("2.5K").length).toBeGreaterThan(0);
    expect(screen.getAllByText("42").length).toBeGreaterThan(0);
    expect(screen.getByText("Today")).toBeInTheDocument();
    expect(screen.getByText("Total served")).toBeInTheDocument();
    expect(screen.getByText("page visits")).toBeInTheDocument();
  });

  it("shows placeholders when the counters are unavailable", async () => {
    bumpStatsMock.mockResolvedValue(null);

    render(<StatsCards />);

    await waitFor(() =>
      expect(screen.getAllByText("—")).toHaveLength(3),
    );
  });
});
