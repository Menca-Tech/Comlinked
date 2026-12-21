"use client";

import { useState, type ReactNode } from "react";

import { ClaimMessage } from "@/components/product/screens/claim-message";
import { Btn, Mono, OfferSeek } from "@/components/product/shared";
import { noteClaimFinished } from "@/components/product/staged-arrival";
import { TwoPanel } from "@/components/product/two-panel";
import { useSimulation } from "@/components/product/use-simulation";
import { Checkbox } from "@/components/ui/checkbox";
import { act, cap, CLAIM_SIGN_IN, firstMatches } from "@/services/comlinked";

function Welcome({
  title,
  sub,
  named,
  children,
}: {
  title: string;
  sub?: string;
  named?: boolean;
  children: ReactNode;
}) {
  const S = useSimulation();
  return (
    <TwoPanel
      focus="main"
      side={
        <>
          {named ? (
            <div className="a-two-co">
              <Mono c={S.me} own />
              {S.me.name}
            </div>
          ) : null}
          <h1 className="a-h1">{title}</h1>
          {sub ? <p className="a-two-lead">{sub}</p> : null}
        </>
      }
    >
      {children}
    </TwoPanel>
  );
}

/** Finishes the claim and opens ComDash's Overview. The day-one Matches arrive one after another
 * the first time Matches opens after it. */
function finishClaim() {
  noteClaimFinished();
  act.claimFinish();
}

// A2 A3: the personal claim link, the profile check and easy sign-in, Google or an emailed link.
// On the Pilot Preview's claim Stop, the message carrying that link comes first and opens the
// profile check. The white action panel leads each step.
export function Claim() {
  const S = useSimulation();
  const [authorized, setAuthorized] = useState(false);
  const m = S.me;
  if (S.claimMessageShown) return <ClaimMessage />;
  if (S.claimStep === 0) {
    return (
      <Welcome title="Your company is already here" sub="3 companies are already a match." named>
        <section className="a-sec">
          <h2 className="a-h2">Your first three matches</h2>
          <div className="a-list">
            {firstMatches().map((c) => (
              <div className="a-li" key={c.id}>
                <Mono c={c} />
                <span className="a-li-m">
                  <strong>{c.name}</strong>
                  <small>{cap(c.why)}</small>
                </span>
              </div>
            ))}
          </div>
        </section>
        <Btn cls="block" onClick={() => act.claimNext()}>
          Claim your profile
        </Btn>
      </Welcome>
    );
  }
  if (S.claimStep === 1) {
    return (
      <Welcome
        title="Check your company profile"
        sub="We built this draft from your website and public directory listings."
      >
        <div className="a-co a-static">
          <Mono c={m} own cls="lg" />
          <span className="a-co-t">
            <strong>{m.name}</strong>
            <small>
              {m.ind}, {m.city}
            </small>
          </span>
        </div>
        <p className="a-why">{cap(m.about)}.</p>
        <p className="a-small">Other members see this description once you confirm it.</p>
        <OfferSeek c={m} />
        <div className="a-sec a-rule">
          <label className="a-check">
            <Checkbox
              id="claim-auth"
              checked={authorized}
              onCheckedChange={(value) => setAuthorized(value === true)}
            />
            <span>I’m authorized to connect my company with other companies on its behalf.</span>
          </label>
          <p className="a-small">
            Your profile, and which companies view it, are visible to other companies on ComLinked.
          </p>
        </div>
        <Btn cls="block" onClick={() => act.claimConfirm(authorized ? "yes" : "")}>
          Confirm and claim
        </Btn>
      </Welcome>
    );
  }
  return (
    <Welcome
      title="Sign in"
      sub="Your claim link came to your work email, so either way you’re in."
      named
    >
      <div className="a-stack a-auth">
        {CLAIM_SIGN_IN.map((option) => (
          <Btn key={option} cls="o block" onClick={finishClaim}>
            {option}
          </Btn>
        ))}
      </div>
    </Welcome>
  );
}
