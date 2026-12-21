import { render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AlertsPanel } from "@/components/product/comdash/alerts-panel";
import { FoundYouAs } from "@/components/product/comdash/found-you-as";
import { IndustryPanel } from "@/components/product/comdash/industry-panel";
import { InterestFunnel } from "@/components/product/comdash/interest-funnel";
import { InterestedCompanies } from "@/components/product/comdash/interested-companies";
import { SearchTermsPanel } from "@/components/product/comdash/search-terms";
import { SignalsTab } from "@/components/product/comdash/signals-tab";
import { VisibilityChart } from "@/components/product/comdash/visibility-chart";
import { act, getState } from "@/services/comlinked";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
  useSearchParams: () => new URLSearchParams(),
}));

describe("Interest Signals for a company with no signals yet", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    act.demoNew();
    act.claimNext();
    act.claimConfirm("yes");
    act.claimFinish();
    getState().signals = [];
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("shows calm empty states on the chart, funnel, table and rail", () => {
    render(
      <>
        <VisibilityChart />
        <InterestFunnel />
        <InterestedCompanies />
        <AlertsPanel />
        <FoundYouAs />
        <IndustryPanel />
        <SearchTermsPanel />
      </>,
    );
    expect(screen.queryByRole("figure")).not.toBeInTheDocument();
    expect(screen.getByText(/Your visibility appears here/)).toBeInTheDocument();
    expect(screen.getByText(/The funnel fills/)).toBeInTheDocument();
    expect(screen.getByText(/No interested companies yet/)).toBeInTheDocument();
    expect(screen.getByText(/^Nothing yet\./)).toBeInTheDocument();
    expect(screen.getByText(/No searches yet\. You’ll see what companies/)).toBeInTheDocument();
    expect(screen.getByText(/An industry shows here once 3/)).toBeInTheDocument();
    expect(screen.getByText(/No searches yet\. The words companies use/)).toBeInTheDocument();
    expect(screen.queryByRole("table")).not.toBeInTheDocument();
  });

  it("shows no percentage on a funnel step of 0", () => {
    getState().signals = [{ co: "sari", type: "search", detail: "snacks", day: getState().day }];
    const { container } = render(<InterestFunnel />);
    expect(container.querySelectorAll(".cd-fstep")).toHaveLength(5);
    expect(screen.queryByText(/of previous/)).not.toBeInTheDocument();
  });
});

describe("the Interest Signals tab", () => {
  it("has one Focus panel, Interested companies, two weeks in and with no signals yet", () => {
    act.demoActive();
    const { container, unmount } = render(<SignalsTab />);
    const focus = container.querySelectorAll("[data-focus-panel]");
    expect(focus).toHaveLength(1);
    expect(focus[0]).toHaveTextContent(/^13 interested companies/);
    unmount();
    getState().signals = [];
    const empty = render(<SignalsTab />).container.querySelectorAll("[data-focus-panel]");
    expect(empty).toHaveLength(1);
    expect(empty[0]).toHaveTextContent(/^Interested companies/);
  });
});
