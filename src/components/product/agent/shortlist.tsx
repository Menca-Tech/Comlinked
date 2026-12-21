import type { AgentRun } from "@/services/comlinked";
import { agentScore, agentShortlist, agentTalkLine, co } from "@/services/comlinked";

const ORDINAL = ["1st", "2nd", "3rd"];
const ordinal = (n: number) => ORDINAL[n - 1] ?? `${n}th`;

/** The Shortlist: every engaged company by current Match Score, with its latest talk step and
 * whether it rose this round. The new leader is announced once per round, never per score. */
export function Shortlist({ run }: { run: AgentRun }) {
  const order = agentShortlist(run);
  const before = agentShortlist({ ...run, round: Math.max(run.round - 1, 0) });
  const leader = order[0];
  return (
    <section className="a-sec">
      <h2 className="a-h2">Shortlist</h2>
      <p className="a-small">
        Ordered by Match Score out of 100. Scores change as each conversation goes.
      </p>
      <p className="sr-only" aria-live="polite">
        {run.round && leader
          ? `After round ${run.round}, ${co(leader.id).name} leads with ${agentScore(run, leader)}.`
          : ""}
      </p>
      <ol className="a-list ag-shortlist" aria-label="Shortlist">
        {order.map((c, i) => {
          const was = before.indexOf(c);
          return (
            <li className="a-li" key={c.id}>
              <span className="ag-rank" aria-hidden="true">
                {i + 1}
              </span>
              <span className="a-li-m">
                <strong>{co(c.id).name}</strong>
                <small>
                  {agentTalkLine(run, c)}
                  {run.round && was > i ? ` · Up from ${ordinal(was + 1)}` : ""}
                </small>
              </span>
              <span className="a-li-r">{agentScore(run, c)}/100</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
