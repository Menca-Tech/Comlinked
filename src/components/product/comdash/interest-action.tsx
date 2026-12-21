"use client";

import { MessageButton } from "@/components/product/message-button";
import type { InterestRow } from "@/services/comlinked";

/** "✓ Connected" or "✓ Messaged" once the Company has acted, otherwise "Connect to message", or
 * Message once connected. Other-chamber rows take no action. */
export function InterestAction({ row }: { row: InterestRow }) {
  if (!row.actionable) return null;
  if (row.status) {
    return (
      <span className="cd-status">
        <span aria-hidden="true">✓ </span>
        {row.status}
      </span>
    );
  }
  return <MessageButton c={row.company} cls="o sm" inRow />;
}
