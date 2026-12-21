"use client";

import { useEffect } from "react";

import { BackupAdminPrompt } from "@/components/product/comdash/backup-admin-prompt";
import { FigureReports } from "@/components/product/comdash/figure-reports";
import { NextActionPanel } from "@/components/product/comdash/next-action";
import { RecommendedCompanies } from "@/components/product/comdash/recommended-companies";
import { SummaryCards } from "@/components/product/comdash/summary-cards";
import { FigureTiles } from "@/components/product/comdash/top-numbers";
import { markDashSeen } from "@/services/comlinked";

// L1 L2 D2 D4: ComDash's Overview tab: the five ComDash Figures on top, Next action as its Focus
// panel, the prompt to name a backup admin from the second visit, the recommended companies and
// the summary cards, then each Figure's report.
export function ComDash() {
  useEffect(() => markDashSeen(), []);
  return (
    <div className="cd-overview">
      <FigureTiles />
      <NextActionPanel />
      <BackupAdminPrompt />
      <RecommendedCompanies />
      <SummaryCards />
      <FigureReports />
    </div>
  );
}
