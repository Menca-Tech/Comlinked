import { Check, X } from "lucide-react";

import { Btn, St } from "@/components/product/shared";
import type { AgentRun } from "@/services/comlinked";
import { act, AGENT_APPROVALS, approver, signedIn } from "@/services/comlinked";

/** The approvals the run has reached: each waits for a person, and shows who decided. */
export function Approvals({ run }: { run: AgentRun }) {
  const reached = AGENT_APPROVALS.filter((a) => run.round >= a.before);
  if (!reached.length) return null;
  return (
    <>
      {reached.map((a) => {
        const decision = run.decisions[a.key];
        return (
          <section className="ag-gate" key={a.key}>
            <h2 className="a-h2">{a.heading}</h2>
            <p className="a-why">{a.why}</p>
            <p className="a-small">Approver: {approver()}</p>
            {decision ? (
              <St
                kind={decision === "approve" ? "good" : ""}
                icon={
                  decision === "approve" ? (
                    <Check className="a-ic" aria-hidden="true" />
                  ) : (
                    <X className="a-ic" aria-hidden="true" />
                  )
                }
              >
                {decision === "approve" ? "Approved by " : "Declined by "}
                {signedIn().name}
              </St>
            ) : (
              <div className="a-row">
                <Btn cls="sm" onClick={() => act.agentDecide(`${a.key}|approve`)}>
                  Approve
                </Btn>
                <Btn cls="o sm" onClick={() => act.agentDecide(`${a.key}|decline`)}>
                  Decline
                </Btn>
              </div>
            )}
          </section>
        );
      })}
    </>
  );
}
