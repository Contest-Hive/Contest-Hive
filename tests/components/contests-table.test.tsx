// @vitest-environment jsdom
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import ContestsTable from "@/components/ContestsTable";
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
  {
    title: "Codeforces Round 999 (Div. 2)",
    url: "https://codeforces.com/contest/999",
    startTime: "2030-01-02T10:00:00Z",
    endTime: "2030-01-02T12:00:00Z",
    duration: 7200,
    platform: "Codeforces",
  },
  {
    title: "GYM Alpha",
    url: "https://codeforces.com/gym/1",
    startTime: "2030-01-03T10:00:00Z",
    endTime: "2030-01-03T12:00:00Z",
    duration: 7200,
    platform: "CF GYM",
  },
];

const LAST_UPDATED = "2026-12-04T13:15:41Z";

function renderTable({
  contestData = CONTESTS,
  perPage = 5,
}: {
  contestData?: ContestType[];
  perPage?: number;
} = {}) {
  return render(
    <ContestsTable
      contestData={contestData}
      perPage={perPage}
      setPerPage={vi.fn()}
      lastUpdated={LAST_UPDATED}
    />,
  );
}

const setStoredPlatform = (platform: string) => {
  localStorage.setItem("platform-name", JSON.stringify(platform));
  window.dispatchEvent(
    new StorageEvent("storage", {
      key: "platform-name",
      newValue: JSON.stringify(platform),
    }),
  );
};

describe("ContestsTable", () => {
  it("lists every contest and the visible range", () => {
    renderTable();

    expect(screen.getByText("Upcoming Contests")).toBeInTheDocument();
    expect(screen.getByText(/Showing/)).toHaveTextContent(
      "Showing 1-3 out of 3 contests",
    );
    for (const contest of CONTESTS) {
      expect(screen.getByText(contest.title)).toBeInTheDocument();
    }
  });

  it("shows an empty range when there is no data", () => {
    renderTable({ contestData: [] });

    expect(screen.getByText(/Showing/)).toHaveTextContent(
      "Showing 0-0 out of 0 contests",
    );
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });

  it("filters contests by the search query", async () => {
    const user = userEvent.setup();
    renderTable();

    await user.type(
      screen.getByPlaceholderText("Search (Ctrl + K)"),
      "codeforces",
    );

    await waitFor(() =>
      expect(screen.queryByText("GYM Alpha")).not.toBeInTheDocument(),
    );
    expect(
      screen.getByText("Codeforces Round 999 (Div. 2)"),
    ).toBeInTheDocument();
    expect(
      screen.queryByText("AtCoder Beginner Contest 400"),
    ).not.toBeInTheDocument();
  });

  it("filters by platform when one is selected", async () => {
    renderTable();

    act(() => setStoredPlatform("Codeforces GYM"));

    await waitFor(() =>
      expect(
        screen.queryByText("Codeforces Round 999 (Div. 2)"),
      ).not.toBeInTheDocument(),
    );
    expect(screen.getByText("GYM Alpha")).toBeInTheDocument();
  });

  it("keeps the search filter when the platform changes", async () => {
    // Regression: a second effect re-filtered by platform only and used to
    // replace the search results whenever the platform changed.
    const user = userEvent.setup();
    renderTable();

    await user.type(
      screen.getByPlaceholderText("Search (Ctrl + K)"),
      "codeforces",
    );

    await waitFor(() =>
      expect(screen.queryByText("GYM Alpha")).not.toBeInTheDocument(),
    );

    act(() => setStoredPlatform("Codeforces GYM"));

    await waitFor(() =>
      expect(screen.getByText(/Showing/)).toHaveTextContent(
        "Showing 0-0 out of 0 contests",
      ),
    );
    expect(screen.queryByText("GYM Alpha")).not.toBeInTheDocument();
  });

  it("pages through the results", async () => {
    const user = userEvent.setup();
    renderTable({ perPage: 1 });

    expect(screen.getByText(/Showing/)).toHaveTextContent(
      "Showing 1-1 out of 3 contests",
    );

    await user.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() =>
      expect(screen.getByText(/Showing/)).toHaveTextContent(
        "Showing 2-2 out of 3 contests",
      ),
    );

    await user.click(screen.getByRole("button", { name: "Next" }));
    await waitFor(() =>
      expect(screen.getByText(/Showing/)).toHaveTextContent(
        "Showing 3-3 out of 3 contests",
      ),
    );
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();

    await user.click(screen.getByRole("button", { name: "Previous" }));
    await waitFor(() =>
      expect(screen.getByText(/Showing/)).toHaveTextContent(
        "Showing 2-2 out of 3 contests",
      ),
    );
  });

  it("pages with the arrow keys", async () => {
    renderTable({ perPage: 1 });

    fireEvent.keyDown(document, { key: "ArrowRight", code: "ArrowRight" });

    await waitFor(() =>
      expect(screen.getByText(/Showing/)).toHaveTextContent(
        "Showing 2-2 out of 3 contests",
      ),
    );

    fireEvent.keyDown(document, { key: "ArrowLeft", code: "ArrowLeft" });

    await waitFor(() =>
      expect(screen.getByText(/Showing/)).toHaveTextContent(
        "Showing 1-1 out of 3 contests",
      ),
    );
  });

  it("shows when the data was last updated", () => {
    renderTable();

    expect(screen.getByText("Last Updated:")).toBeInTheDocument();
  });
});
