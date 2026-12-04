// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import Contest from "@/components/sub/Contest";
import type { ContestType } from "@/lib/types";

const GYM_CONTEST: ContestType = {
  title: "GYM Alpha",
  url: "https://codeforces.com/gym/1",
  startTime: "2030-01-03T10:00:00Z",
  endTime: "2030-01-03T12:00:00Z",
  duration: 7200,
  platform: "CF GYM",
};

const RENDER = (contest: ContestType) =>
  render(
    <table>
      <tbody>
        <Contest contest={contest} index={0} />
      </tbody>
    </table>,
  );

describe("Contest", () => {
  it("links the title to the contest page", () => {
    RENDER(GYM_CONTEST);

    const link = screen.getByRole("link", { name: /GYM Alpha/ });

    expect(link).toHaveAttribute("href", GYM_CONTEST.url);
    expect(link).toHaveAttribute("target", "_blank");
  });

  it("marks GYM contests", () => {
    RENDER(GYM_CONTEST);

    expect(screen.getByText(/\[GYM\]/)).toBeInTheDocument();
  });

  it("does not mark regular contests as GYM", () => {
    RENDER({ ...GYM_CONTEST, platform: "Codeforces", title: "Round 999" });

    expect(screen.queryByText(/\[GYM\]/)).not.toBeInTheDocument();
  });

  it("shows the platform logo", () => {
    RENDER(GYM_CONTEST);

    expect(screen.getByAltText("CF GYM")).toHaveAttribute(
      "src",
      "/assets/svgs/platforms/transparent/codeforces.svg",
    );
  });

  it("shows the contest duration", () => {
    RENDER(GYM_CONTEST);

    expect(screen.getByText("2h")).toBeInTheDocument();
  });

  it("offers a Google Calendar link", () => {
    RENDER(GYM_CONTEST);

    const calendarLinks = screen.getAllByRole("link", {
      name: /add to calender/i,
    });

    expect(calendarLinks.length).toBeGreaterThan(0);
    for (const link of calendarLinks) {
      expect(link.getAttribute("href")).toContain(
        "calendar.google.com/calendar/u/0/r/eventedit",
      );
      expect(link).toHaveAttribute("target", "_blank");
    }
  });
});
