"use client";

import type { MouseEvent } from "react";
import { Clock } from "lucide-react";

import { Btn, St } from "@/components/product/shared";
import { useSimulation } from "@/components/product/use-simulation";
import type { Company } from "@/services/comlinked";
import { act, canMessage, hasClaimed } from "@/services/comlinked";

/** Message for a connected Company. Otherwise "Connect to message", which sends a Connection
 * Request; a pending request reads as pending; a Company that hasn't claimed gets nothing. In a
 * row of several companies, `inRow` names the company for screen readers and keeps the click from
 * opening the row. */
export function MessageButton({
  c,
  cls,
  inRow = false,
}: {
  c: Pick<Company, "id" | "name">;
  cls?: string;
  inRow?: boolean;
}) {
  const S = useSimulation();
  const run = (fn: () => void) => (event: MouseEvent) => {
    if (inRow) event.stopPropagation();
    fn();
  };
  if (canMessage(c.id)) {
    return (
      <Btn
        cls={cls}
        aria-label={inRow ? `Message ${c.name}` : undefined}
        onClick={run(() => act.message(c.id))}
      >
        Message
      </Btn>
    );
  }
  if (!hasClaimed(c.id)) return null;
  if (S.conn[c.id] === "pending") {
    return <St icon={<Clock className="a-ic" aria-hidden="true" />}>Connection Request pending</St>;
  }
  return (
    <Btn
      cls={cls}
      aria-label={inRow ? `Connect to message ${c.name}` : undefined}
      onClick={run(() => act.connect(c.id))}
    >
      Connect to message
    </Btn>
  );
}
