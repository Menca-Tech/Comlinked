"use client";

import Link from "next/link";

import { DashPanel } from "@/components/product/comdash/dash-panel";
import { QueueRow } from "@/components/product/comdash/queue-row";
import { useSimulation } from "@/components/product/use-simulation";
import { paths } from "@/paths";
import { firstMatches, matchReason } from "@/services/comlinked";

/** The companies ComLinked recommends meeting: on the claim day, the three Day-one Matches. Matches
 * is one click away. */
export function RecommendedCompanies() {
  useSimulation();
  const companies = firstMatches();
  if (!companies.length) return null;
  return (
    <DashPanel
      title="Recommended companies"
      note={
        <Link href={paths.product.matches} className="cd-link">
          Open Matches
        </Link>
      }
    >
      {companies.map((c) => (
        <QueueRow key={c.id} name={c.name} meta={matchReason(c)} />
      ))}
    </DashPanel>
  );
}
