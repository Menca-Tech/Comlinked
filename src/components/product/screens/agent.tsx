"use client";

import { Approvals } from "@/components/product/agent/approvals";
import { MandateForm } from "@/components/product/agent/mandate-form";
import { Booked, Offer } from "@/components/product/agent/offer";
import { Shortlist } from "@/components/product/agent/shortlist";
import { Back, Btn, PageHead } from "@/components/product/shared";
import { useSimulation } from "@/components/product/use-simulation";
import { cn } from "@/lib/utils";
import type { AgentRun } from "@/services/comlinked";
import {
  act,
  AGENT_ENGAGE_LIMIT,
  AGENT_ROUNDS,
  agentCanPlay,
  agentStopped,
  agentTalksDone,
  agentWaiting,
} from "@/services/comlinked";

/** Where the run stands, in a few words beside its controls. */
function runStatus(run: AgentRun) {
  if (agentStopped(run)) return "Talks stopped";
  if (run.booked.length) return "Run complete";
  if (agentTalksDone(run)) return "Talks finished: your choice";
  if (agentWaiting(run)) return "Waiting for your approval";
  return `Round ${run.round} of ${AGENT_ROUNDS}`;
}

/** What the agent is doing with the Mandate: how many it talks to, and why that many. */
function Engagement({ run }: { run: AgentRun }) {
  const n = run.engaged.length;
  return (
    <section className="a-sec">
      <p className="a-why">
        <b>Mandate:</b> {run.need}.
      </p>
      <p className="a-small">
        {n === AGENT_ENGAGE_LIMIT
          ? `The agent talks to ${n} companies at once.`
          : `${n} compan${n === 1 ? "y is" : "ies are"} claimed with an agent on, so the agent talks to ${n === 1 ? "it" : `all ${n}`} at once (up to ${AGENT_ENGAGE_LIMIT}).`}
      </p>
    </section>
  );
}

/** The run's controls: play it a round or to the next approval, or change the Mandate. */
function Controls({ run }: { run: AgentRun }) {
  const playable = agentCanPlay(run);
  return (
    <div className="a-row">
      <Btn cls={cn(!playable && "o", "sm")} disabled={!playable} onClick={() => act.agentNext()}>
        Next round
      </Btn>
      <Btn cls="o sm" disabled={!playable} onClick={() => act.agentPlay()}>
        Play to the next approval
      </Btn>
      <Btn cls="g sm" onClick={() => act.agentRestart()}>
        Change the Mandate
      </Btn>
      <span className="a-small">{runStatus(run)}</span>
    </div>
  );
}

/** The AI Lead Agent: the Mandate, then up to 15 talks at once, two approvals, and the person's
 * choice of whom to meet. Part of the Pilot (ADR 0011). */
export function Agent() {
  const S = useSimulation();
  const run = S.agent;
  const back = <Back label="Back" onClick={() => act.nav(S.claimed ? "dash" : "home")} />;
  if (!run) {
    return (
      <div className="w-read">
        <PageHead
          title="AI Lead Agent"
          back={back}
          sub={
            <p className="a-why">
              It talks to many matching companies at once, ranks them as it learns, and lets you
              choose whom to meet. People approve pricing, the schedule and every appointment.
            </p>
          }
        />
        <MandateForm />
      </div>
    );
  }
  if (!run.engaged.length) {
    return (
      <div className="w-read">
        <PageHead title="AI Lead Agent" back={back} />
        <section className="a-sec a-surface">
          <p className="a-why">
            The agent found no company it can talk to for “{run.need}”. Try naming a product or
            service other companies offer.
          </p>
          <Btn cls="block" onClick={() => act.agentRestart()}>
            Change the Mandate
          </Btn>
        </section>
      </div>
    );
  }
  return (
    <div className="w-read">
      <PageHead title="AI Lead Agent" back={back} />
      <Engagement run={run} />
      <Controls run={run} />
      <Approvals run={run} />
      {agentStopped(run) ? (
        <section className="a-sec a-surface">
          <p className="a-why">
            You declined, so the agent stopped the talks politely. Nothing more was shared and
            nothing was booked.
          </p>
          <Btn cls="block" onClick={() => act.agentRestart()}>
            Start again
          </Btn>
        </section>
      ) : null}
      {agentTalksDone(run) && !run.booked.length ? <Offer run={run} /> : null}
      {run.booked.length ? <Booked run={run} /> : null}
      <div className="a-surface" data-density="compact">
        <Shortlist run={run} />
      </div>
    </div>
  );
}
