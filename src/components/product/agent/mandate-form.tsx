import { focusPanel } from "@/components/product/focus-panel";
import { Btn } from "@/components/product/shared";
import { useSimulation } from "@/components/product/use-simulation";
import { Textarea } from "@/components/ui/textarea";
import { act, AGENT_TYPES, approver, setForm } from "@/services/comlinked";

/** The Mandate: what the agent should find, and the button that starts it. */
export function MandateForm() {
  const f = useSimulation().forms;
  return (
    <section className="a-card" {...focusPanel(true)}>
      <h2 className="a-h2">What should your agent find?</h2>
      <div className="a-row" role="group" aria-label="Match type">
        {Object.keys(AGENT_TYPES).map((k) => (
          <button
            key={k}
            type="button"
            className="cd-chip"
            aria-pressed={f.agentType === k}
            onClick={() => act.agentType(k)}
          >
            {AGENT_TYPES[k]?.label}
          </button>
        ))}
      </div>
      <div>
        <label className="a-label" htmlFor="f-agentNeed">
          What your company needs
        </label>
        <Textarea
          className="a-input"
          id="f-agentNeed"
          rows={3}
          value={f.agentNeed}
          onChange={(event) => setForm("agentNeed", event.target.value)}
        />
      </div>
      <p className="a-small">
        Approver: {approver()}. Nothing about pricing or your schedule is shared, and no appointment
        is booked, without your approval.
      </p>
      <Btn cls="block" onClick={() => act.agentStart()}>
        Start the agent
      </Btn>
    </section>
  );
}
