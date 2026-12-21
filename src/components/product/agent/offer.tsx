import { Check } from "lucide-react";

import { Btn, St } from "@/components/product/shared";
import { Checkbox } from "@/components/ui/checkbox";
import type { AgentRun } from "@/services/comlinked";
import { act, agentOffer, agentScore, co, meetingAttendees } from "@/services/comlinked";

const COUNT_WORDS = ["one", "two", "three"];
const NUMBER_WORDS = ["one", "two", "three"];

/** The question the agent asks once talks finish, for an offer of `n` companies. */
function offerQuestion(n: number) {
  if (n === 1) return "This is the best match. Book an appointment?";
  const counts = n === 2 ? "both or one" : "all three, two or one";
  return `These are the top ${NUMBER_WORDS[n - 1]}. Book appointments with ${counts}?`;
}

/** The choice label for meeting `k` of `n` offered companies. */
function countLabel(k: number, n: number) {
  if (k === n) return n === 3 ? "All three" : n === 2 ? "Both" : "Book it";
  const word = COUNT_WORDS[k - 1] ?? String(k);
  return word.charAt(0).toUpperCase() + word.slice(1);
}

/** Once talks finish: the top companies with their scores, and the person's choice of whom to
 * meet. Booking stays off until exactly that many are picked. */
export function Offer({ run }: { run: AgentRun }) {
  const offer = agentOffer(run);
  const { count, ids } = run.pick;
  const picking = count !== null && count < offer.length;
  return (
    <section className="a-sec a-surface">
      <h2 className="a-h2">{offerQuestion(offer.length)}</h2>
      <ol className="a-list">
        {offer.map((c) => (
          <li className="a-li" key={c.id}>
            <span className="a-li-m">
              {picking ? (
                <label className="a-check">
                  <Checkbox
                    checked={ids.includes(c.id)}
                    onCheckedChange={() => act.agentPickToggle(c.id)}
                  />
                  <strong>{co(c.id).name}</strong>
                </label>
              ) : (
                <strong>{co(c.id).name}</strong>
              )}
            </span>
            <span className="a-li-r">Match Score {agentScore(run, c)}/100</span>
          </li>
        ))}
      </ol>
      <div className="a-row" role="group" aria-label="How many to meet">
        {offer
          .map((_, i) => offer.length - i)
          .map((k) => (
            <button
              key={k}
              type="button"
              className="cd-chip"
              aria-pressed={count === k}
              onClick={() => act.agentPickCount(k)}
            >
              {countLabel(k, offer.length)}
            </button>
          ))}
      </div>
      {picking ? (
        <p className="a-small">
          Pick {COUNT_WORDS[count - 1]}: {ids.length} of {count} picked.
        </p>
      ) : null}
      <Btn
        cls="block"
        disabled={count === null || ids.length !== count}
        onClick={() => act.agentBookPicked()}
      >
        Book{" "}
        {count === null
          ? "appointments"
          : count === 1
            ? "the appointment"
            : `${count} appointments`}
      </Btn>
    </section>
  );
}

/** The appointments the agent booked, and what comes after the Pilot. */
export function Booked({ run }: { run: AgentRun }) {
  return (
    <section className="a-sec a-surface">
      <St kind="good" icon={<Check className="a-ic" aria-hidden="true" />}>
        {run.booked.length === 1
          ? "Appointment booked"
          : `${run.booked.length} appointments booked`}
      </St>
      <ul className="a-list">
        {run.booked.map((b) => (
          <li className="a-li" key={b.id}>
            <span className="a-li-m">
              <strong>{co(b.id).name}</strong>
              <small>
                {b.when}. Attending: {meetingAttendees()}, and {co(b.id).name}’s representatives.
              </small>
            </span>
          </li>
        ))}
      </ul>
      <p className="a-why">
        After the Pilot, the agent can carry a deal on: proposal, purchase order, delivery, invoice
        and follow-ups.
      </p>
    </section>
  );
}
