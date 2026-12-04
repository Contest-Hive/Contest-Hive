// @vitest-environment jsdom
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";

import CompressedContestTable from "@/components/CompressedContestTable";
import NavBar from "@/components/Navbar";
import RelativeTime from "@/components/sub/RelativeTime";
import ExpandOrShrink from "@/components/sub/ExpandOrShrink";
import FocusedPage from "@/app/focused/components/FocusedPage";
import NavMenu from "@/components/mobile/NavMenu";
import type { ContestType } from "@/lib/types";

const CONTESTS: ContestType[] = Array.from({ length: 4 }, (_, index) => ({
  title: `Contest ${index + 1}`,
  url: `https://atcoder.jp/contests/abc${400 + index}`,
  startTime: `2030-01-0${index + 1}T10:00:00Z`,
  endTime: `2030-01-0${index + 1}T11:40:00Z`,
  duration: 6000,
  platform: "Atcoder",
}));

const LAST_UPDATED = "2026-12-04T13:15:41Z";

afterEach(() => {
  vi.useRealTimers();
});

describe("RelativeTime", () => {
  it("describes how long ago the data was updated", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-04T13:20:41Z"));

    render(<RelativeTime utcTime={LAST_UPDATED} />);

    expect(screen.getByText("Last Updated:")).toBeInTheDocument();
    expect(screen.getByText("5 minutes ago")).toBeInTheDocument();
  });

  it("uses the singular for one minute and 'Now' for fresh data", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-04T13:16:41Z"));

    const { rerender } = render(<RelativeTime utcTime={LAST_UPDATED} />);

    expect(screen.getByText("1 minute ago")).toBeInTheDocument();

    vi.setSystemTime(new Date("2026-12-04T13:15:41Z"));
    rerender(<RelativeTime utcTime={LAST_UPDATED} />);

    expect(screen.getByText("Now")).toBeInTheDocument();
  });
});

describe("ExpandOrShrink", () => {
  it("renders square svg icons without the invalid hanging attribute", () => {
    // Regression: the icon used `hanging={1}` instead of `height={1}`.
    const { container } = render(
      <ExpandOrShrink isExpanded={false} handleToggleExpanded={vi.fn()} />,
    );

    const svgs = container.querySelectorAll("svg");

    expect(svgs.length).toBeGreaterThan(0);
    for (const svg of Array.from(svgs)) {
      expect(svg.getAttribute("height")).toBe("1");
      expect(svg.hasAttribute("hanging")).toBe(false);
    }
  });

  it("toggles by click and with Ctrl + .", () => {
    const handleToggleExpanded = vi.fn();

    render(
      <ExpandOrShrink
        isExpanded={false}
        handleToggleExpanded={handleToggleExpanded}
      />,
    );

    fireEvent.click(screen.getByRole("button"));
    expect(handleToggleExpanded).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(document, {
      key: ".",
      code: "Period",
      ctrlKey: true,
    });
    expect(handleToggleExpanded).toHaveBeenCalledTimes(2);
  });
});

describe("NavBar", () => {
  it("renders the brand and navigation links", () => {
    render(<NavBar />);

    expect(screen.getByRole("link", { name: /contest hive/i })).toHaveAttribute(
      "href",
      "/",
    );
    expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
      "href",
      "/about",
    );
    expect(screen.getByRole("link", { name: "Credits" })).toHaveAttribute(
      "href",
      "/credits",
    );
    expect(screen.getByRole("link", { name: /focused/i })).toHaveAttribute(
      "href",
      "/focused",
    );
  });

  it("offers the theme toggle and the mobile menu", () => {
    render(<NavBar />);

    expect(
      screen.getByRole("button", { name: /toggle theme/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /open menu/i }),
    ).toBeInTheDocument();
  });
});

describe("NavMenu", () => {
  it("renders the mobile menu trigger", () => {
    render(<NavMenu />);

    expect(
      screen.getByRole("button", { name: /open menu/i }),
    ).toBeInTheDocument();
  });
});

describe("CompressedContestTable", () => {
  it("renders the glance section and honours the saved page size", () => {
    localStorage.setItem("compressed-per-page", JSON.stringify("3"));

    render(
      <CompressedContestTable
        contestData={CONTESTS}
        lastUpdated={LAST_UPDATED}
      />,
    );

    expect(screen.getByText(/Take a/)).toBeInTheDocument();
    expect(screen.getByText("Glance")).toBeInTheDocument();
    expect(screen.getByText(/Showing/)).toHaveTextContent(
      "Showing 1-3 out of 4 contests",
    );
    expect(screen.queryByText("Contest 4")).not.toBeInTheDocument();
  });
});

describe("FocusedPage", () => {
  it("renders the table with the saved page size", () => {
    localStorage.setItem("focused-per-page", JSON.stringify("2"));
    localStorage.setItem("expanded", JSON.stringify("false"));

    render(<FocusedPage contestData={CONTESTS} lastUpdated={LAST_UPDATED} />);

    expect(screen.getByText(/Showing/)).toHaveTextContent(
      "Showing 1-2 out of 4 contests",
    );
  });

  it("widens the table area with the expand toggle", async () => {
    localStorage.setItem("focused-per-page", JSON.stringify("5"));
    localStorage.setItem("expanded", JSON.stringify("false"));

    const user = userEvent.setup();
    render(<FocusedPage contestData={CONTESTS} lastUpdated={LAST_UPDATED} />);

    const wrapper = document.querySelector(".my-5") as HTMLElement;

    await waitFor(() => expect(wrapper).toHaveClass("max-w-screen-lg"));

    const expandButton = screen
      .getAllByRole("button")
      .find((button) => button.className.includes("max-w-12"));

    expect(expandButton).toBeTruthy();

    await user.click(expandButton!);

    await waitFor(() => expect(wrapper).toHaveClass("max-w-screen-2xl"));
    expect(JSON.parse(localStorage.getItem("expanded")!)).toBe(true);
  });
});
