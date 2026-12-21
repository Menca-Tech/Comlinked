"use client";

import { DashPanel, EmptyNote } from "@/components/product/comdash/dash-panel";
import { QueueRow } from "@/components/product/comdash/queue-row";
import { useSimulation } from "@/components/product/use-simulation";
import { comDashFigures, figureRows, type ComDashFigure } from "@/services/comlinked";

/** One Figure's report: the companies behind its number, or its empty line at 0. Its anchor is
 * where the Figure's tile leads. */
function FigureReport({ figure }: { figure: ComDashFigure }) {
  const rows = figureRows(figure.key);
  return (
    <DashPanel id={figure.anchor} className="cd-report" title={figure.report} note="last 7 days">
      {rows.length ? (
        rows.map((row) => (
          <QueueRow
            key={row.id}
            name={row.company.name}
            meta={row.detail ? `${row.when} · ${row.detail}` : row.when}
          />
        ))
      ) : (
        <EmptyNote>{figure.empty}</EmptyNote>
      )}
    </DashPanel>
  );
}

/** The five Figures' reports, in the tiles' order, further down the Overview. */
export function FigureReports() {
  useSimulation();
  return (
    <div className="cd-reports">
      {comDashFigures().map((figure) => (
        <FigureReport key={figure.key} figure={figure} />
      ))}
    </div>
  );
}
