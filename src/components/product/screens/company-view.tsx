"use client";

import { Check, Clock } from "lucide-react";

import { ClaimMark } from "@/components/product/claim-mark";
import { MessageButton } from "@/components/product/message-button";
import { PeopleSection } from "@/components/product/people-section";
import {
  Back,
  Btn,
  FitMark,
  MutualLine,
  OfferSeek,
  Panel,
  ProfileHead,
  ReasonList,
  St,
  useReplaced,
  WhyMeet,
} from "@/components/product/shared";
import { useSimulation } from "@/components/product/use-simulation";
import type { Company, ProfileView } from "@/services/comlinked";
import { act, co, degreeLabel, fit, NEIGHBORS, profileView, winsOf } from "@/services/comlinked";

/** Where the two Companies stand, and what can be done next. ComMail opens once they connect. */
function ContactActions({ c }: { c: Company }) {
  const S = useSimulation();
  const conn = S.conn[c.id];
  const asked = S.incoming.some((r) => r.co === c.id);
  const replaced = useReplaced(conn !== undefined);
  return (
    <div className="a-acts">
      {conn === "connected" ? (
        <St kind="good" icon={<Check className="a-ic" aria-hidden="true" />} {...replaced}>
          Connected to your company
        </St>
      ) : conn === "pending" ? (
        <>
          <St icon={<Clock className="a-ic" aria-hidden="true" />} {...replaced}>
            Connection Request sent
          </St>
          <Btn cls="g" onClick={() => act.withdraw(c.id)}>
            Withdraw
          </Btn>
        </>
      ) : asked ? (
        <>
          <Btn onClick={() => act.acceptReq(c.id)}>Accept</Btn>
          <Btn cls="g" onClick={() => act.ignoreReq(c.id)}>
            Ignore
          </Btn>
        </>
      ) : (
        <Btn onClick={() => act.connect(c.id)}>Connect</Btn>
      )}
      {conn === "connected" ? <MessageButton c={c} /> : null}
    </div>
  );
}

/** The full profile of a Company that has claimed. */
function ClaimedProfile({
  c,
  view,
}: {
  c: Company;
  view: Extract<ProfileView, { claimed: true }>;
}) {
  const S = useSimulation();
  const wins = winsOf(c);
  const total = (NEIGHBORS[c.id] ?? []).length + (S.conn[c.id] === "connected" ? 1 : 0);
  const degree = degreeLabel(c);
  return (
    <>
      <ContactActions c={c} />
      <WhyMeet c={c} />
      {c.joinedDay ? null : <ReasonList c={c} />}
      <MutualLine c={c} />
      <p className="a-small">
        {total} company connection{total === 1 ? "" : "s"}
        {degree ? ` · ${degree} degree` : ""}. Only the count and mutual connections are shared.
      </p>
      {view.products ? (
        <>
          <OfferSeek c={view.products} />
          <PeopleSection companyId={c.id} />
        </>
      ) : (
        <p className="a-note">Connect to see whom to contact and their products and services.</p>
      )}
      {wins.length ? (
        <section className="a-sec a-rule">
          <h2 className="a-h2">Testimonials</h2>
          {wins.map((w) => (
            <p className="a-why" key={`${w.day}|${w.a}|${w.b}|${w.need}`}>
              <b>{w.need}</b> {w.got}
            </p>
          ))}
        </section>
      ) : null}
      <p className="a-small">This company can see that yours viewed its profile.</p>
    </>
  );
}

/** The public basics of a Company that has not claimed: a reason to meet it, and nothing to do
 * yet, since it can't connect or receive messages until it claims. */
function UnclaimedProfile({ c }: { c: Company }) {
  return (
    <>
      <WhyMeet c={c} />
      <p className="a-small">
        {c.name} hasn’t claimed its profile yet, so other members see only its name, industry, city
        and website. You can connect once it claims.
      </p>
    </>
  );
}

// Another Company's profile, opened from any list.
export function CompanyView() {
  const S = useSimulation();
  if (!S.viewCo) return null;
  const c = co(S.viewCo);
  const view = profileView(c);
  return (
    <div className="w-read">
      <Back label="Back" onClick={() => act.closeCo()} />
      <Panel>
        <ProfileHead
          c={view}
          tail={c.joinedDay ? null : <FitMark score={fit(c).score} />}
          note={
            <>
              {view.website ? <p className="a-small">{view.website}</p> : null}
              <ClaimMark c={c} />
            </>
          }
        />
        {view.claimed ? <ClaimedProfile c={c} view={view} /> : <UnclaimedProfile c={c} />}
      </Panel>
    </div>
  );
}
