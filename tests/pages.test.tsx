// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const redirectMock = vi.hoisted(() =>
  vi.fn((url: string) => {
    throw new Error(`NEXT_REDIRECT:${url}`);
  }),
);

vi.mock("next/navigation", () => ({ redirect: redirectMock }));

import About from "@/app/about/page";
import Credits from "@/app/credits/page";
import DOCS from "@/app/docs/page";
import NotFound from "@/app/not-found";

describe("About page", () => {
  it("renders the story, FAQ and comparison", () => {
    render(<About />);

    expect(screen.getByText("About Contest Hive")).toBeInTheDocument();
    expect(screen.getByText("Is it free to use?")).toBeInTheDocument();
    expect(
      screen.getByText("Does the API have rate limit?"),
    ).toBeInTheDocument();
    expect(screen.getByText("Why us?")).toBeInTheDocument();
  });

  it("lists the comparison columns in the same order as the cells", () => {
    render(<About />);

    const headers = screen
      .getAllByRole("columnheader")
      .map((header) => header.textContent);

    expect(headers.slice(0, 5)).toEqual([
      "Features",
      "Contest Hive",
      "Clist",
      "StopStalk*",
      "Kontests*",
    ]);

    const firstRow = screen.getAllByRole("row")[1];
    const cells = Array.from(firstRow.querySelectorAll("td")).map(
      (cell) => cell.textContent,
    );

    expect(cells).toHaveLength(5);
    expect(cells[0]).toContain("Working?");
  });
});

describe("Credits page", () => {
  it("thanks the contributors", () => {
    render(<Credits />);

    expect(screen.getByText("Credits & Thanks")).toBeInTheDocument();
    expect(screen.getByText("Ahsan Habib Nayef")).toBeInTheDocument();
    expect(screen.getByText("Safin Sarker")).toBeInTheDocument();
    expect(screen.getByText("Full-Stack Developer")).toBeInTheDocument();
    expect(
      screen.getByText("Competitive Programmer"),
    ).toBeInTheDocument();
  });
});

describe("Not found page", () => {
  it("shows the 404 page with a way home", () => {
    render(<NotFound />);

    expect(screen.getByText("404")).toBeInTheDocument();
    expect(screen.getByText(/can'?t find that page/i)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "Back to Homepage" }),
    ).toHaveAttribute("href", "/");
  });
});

describe("Docs page", () => {
  it("redirects to the hosted documentation", () => {
    expect(() => DOCS()).toThrow(
      "NEXT_REDIRECT:https://contest-hive.github.io/docs/",
    );
    expect(redirectMock).toHaveBeenCalledWith(
      "https://contest-hive.github.io/docs/",
    );
  });
});
