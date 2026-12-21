"use client";

import type { MouseEvent } from "react";
import Link from "next/link";

import { useSimulation } from "@/components/product/use-simulation";
import { paths } from "@/paths";
import { comDashFigures, type ComDashFigure } from "@/services/comlinked";

const ARROW = { up: "▲ ", down: "▼ ", same: "" } as const;
const SPOKEN = { up: "Up ", down: "Down ", same: "" } as const;

function Change({ change, trend }: Pick<ComDashFigure, "change" | "trend">) {
  if (!change || !trend) return null;
  return (
    <span className={`cd-d ${trend}`}>
      <span aria-hidden="true">{ARROW[trend]}</span>
      <span className="sr-only">{SPOKEN[trend]}</span>
      {change}
    </span>
  );
}

/** Brings a Figure's report into view and moves focus to its heading. With reduced motion it
 * jumps there instead of scrolling smoothly. */
function openReport(event: MouseEvent<HTMLAnchorElement>, anchor: string) {
  const report = document.getElementById(anchor);
  if (!report) return;
  event.preventDefault();
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  report.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  const heading = report.querySelector<HTMLElement>("h2");
  if (heading) {
    heading.tabIndex = -1;
    heading.focus({ preventScroll: true });
  }
  window.history.replaceState(null, "", `#${anchor}`);
}

/** The five ComDash Figures for the last 7 days, each read as label, figure, then how it changed,
 * and each a link to its report further down the Overview. An agent Figure still at 0 offers to
 * start the agent. */
export function FigureTiles() {
  useSimulation();
  const figures = comDashFigures();
  const compared = figures.some((f) => f.change !== null);
  return (
    <section aria-label="ComDash Figures">
      <p className="cd-sub">
        {compared
          ? "Last 7 days, compared with the 7 days before."
          : "Last 7 days. Comparisons start after your first two weeks."}
      </p>
      <ul className="cd-tiles">
        {figures.map((f) => (
          <li key={f.key} className="cd-panel cd-tile">
            <a
              href={`#${f.anchor}`}
              className="cd-tile-link"
              onClick={(event) => openReport(event, f.anchor)}
            >
              <span className="cd-k">{f.label}</span>
              <span className="cd-v">{f.value}</span>
              <Change change={f.change} trend={f.trend} />
            </a>
            {f.startAgent ? (
              <Link href={paths.product.agent} className="cd-link">
                Start your agent
              </Link>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}
