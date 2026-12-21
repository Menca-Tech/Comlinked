import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FigureReports } from "@/components/product/comdash/figure-reports";
import { FigureTiles } from "@/components/product/comdash/top-numbers";
import { paths } from "@/paths";
import { act, comDashFigures, getState, type FigureKey } from "@/services/comlinked";

// The Figures' wording is pinned once, in the seam's tests; these read it from the seam.
function figure(key: FigureKey) {
  const found = comDashFigures().find((f) => f.key === key);
  if (!found) throw new Error(`No ComDash Figure ${key}`);
  return found;
}

function claimedToday() {
  act.demoNew();
  act.claimNext();
  act.claimConfirm("yes");
  act.claimFinish();
}

describe("the ComDash Figures row", () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    claimedToday();
  });
  afterEach(() => vi.useRealTimers());

  it("shows exactly five tiles, in order, each linking to its report", () => {
    render(<FigureTiles />);
    const tiles = screen.getAllByRole("listitem");
    expect(tiles).toHaveLength(5);
    const links = tiles.map((tile) => within(tile).getAllByRole("link")[0]);
    const figures = comDashFigures();
    expect(links.map((link) => link?.querySelector(".cd-k")?.textContent)).toEqual(
      figures.map((f) => f.label),
    );
    expect(links.map((link) => link?.getAttribute("href"))).toEqual(
      figures.map((f) => `#${f.anchor}`),
    );
  });

  it("offers to start the agent on its two Figures while they read 0", () => {
    render(<FigureTiles />);
    const start = screen.getAllByRole("link", { name: "Start your agent" });
    expect(start).toHaveLength(2);
    start.forEach((link) => expect(link).toHaveAttribute("href", paths.product.agent));
  });

  it("shows five tiles reading 0, and every report's empty line, with no signals", () => {
    getState().signals = [];
    render(
      <>
        <FigureTiles />
        <FigureReports />
      </>,
    );
    expect(
      screen.getAllByRole("listitem").map((tile) => tile.querySelector(".cd-v")?.textContent),
    ).toEqual(["0", "0", "0", "0", "0"]);
    for (const f of comDashFigures()) expect(screen.getByText(f.empty)).toBeInTheDocument();
  });

  it("jumps to the report with reduced motion, and moves focus to its heading, on Enter", async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: query.includes("reduce") }));
    render(
      <>
        <FigureTiles />
        <FigureReports />
      </>,
    );
    const search = figure("search");
    const tile = screen.getByRole("link", { name: new RegExp(`^${search.label}`) });
    tile.focus();
    await user.keyboard("{Enter}");
    expect(screen.getByRole("heading", { name: search.report })).toHaveFocus();
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: "auto", block: "start" });
    vi.unstubAllGlobals();
  });

  it("lists the company behind a Figure in its report", () => {
    render(<FigureReports />);
    const views = figure("views");
    const report = screen.getByRole("heading", { name: views.report }).closest("section");
    if (!report) throw new Error("The views report is not a section");
    expect(report).toHaveAttribute("id", views.anchor);
    expect(within(report).getByText("Luntian Foods Inc.")).toBeInTheDocument();
  });
});
