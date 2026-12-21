# One demo with the agent: Richard's Nov 22 changes

**Status:** built 2026-12-21 on `feat/richard-nov22`: tickets 01 (50802cc), 02 (c705c87) and 03 (the branch's last commit, "connections unlock contacts and ComMail, and ECCP's view"). Tickets in `.scratch/richard-nov22/issues/`.
**Date:** 2026-12-21
**Source:** the call with Richard Caballero on 2026-11-22 (Fathom recording 910707144, the first 76 minutes) and the short grilling on it on 2026-12-21 (7 decisions). The user confirmed the test seams and asked for this spec.
**Why now:** Richard builds his ECCP slide deck from the finished Demo, so he is waiting on these changes.
**Feature IDs:** A2 Claim your profile and A3 Easy sign-in (refined: three clicks, Google and email link only), L1 Day-one matches (shown on ComDash), L2 ComDash interest signals (now the five ComDash Figures), D2 Daily lead list (Message only once connected), D5 Monthly top companies (points shown), C1 Company connections (what connecting unlocks), C2 ComMail (connected only). The AI Lead Agent has no plan ID; [ADR 0011](../adr/0011-ai-lead-agent-in-pilot-scope.md) brings it into the Pilot up to the booked appointment. The Pilot Preview itself is specified in [2026-11-17-pilot-preview.md](2026-11-17-pilot-preview.md); this spec changes it.
**Vocabulary:** [CONTEXT.md](../../CONTEXT.md). New in this round: **ComDash Figures**, **Shortlist**; changed: **AI Lead Agent**, **Claim**, **Connection**, **ComMail**, **Daily Lead List**.
**Works on:** a new branch off `main` at or after `d83aca8`. The glossary edits and ADR 0011 are uncommitted on `main`; commit them on that branch first.

## Problem Statement

Richard walked through the Demo on 2026-11-22 to get it ready for ECCP. He could not follow it, and ECCP won't either:

- **There are two demos.** The Pilot Preview's six Stops never show the AI Lead Agent. The agent lives on its own screen, and in the Pilot Preview it is switched off as an after-MVP preview. Richard is selling the agent to ECCP as part of the Pilot.
- **The first visit has no wow.** A claim takes four clicks, offers four ways to sign in (Google, Facebook, email link, mobile number) and ends on Matches. Richard's rule, learned from ComLinked's first try: three clicks, then the member is inside, on ComDash, looking at a filled-in profile and the companies it should meet.
- **ComDash's numbers don't prove value.** It shows six tiles (Search appearances, Recommendations, Messages, Introductions, Profile views, Profile saves). Some are unclear ("Recommendations" of what?), some don't matter to a member, none of them is the agent's, and clicking one shows nothing. Richard: "That's where the value is."
- **The agent engages one company.** It scores candidates but only talks to one, so Richard's question has no answer: how does the agent use the score if it can't know the score before it talks?
- **Connecting changes nothing.** A Company's profile looks the same connected or not, and anyone can message anyone. Members have no reason to connect, and the Demo can't show what a Connection is worth.
- **ECCP's view doesn't say what ECCP cares about.** It shows claims, the success wall and Monthly Top Companies, but not how many members connect or use their agent, and not why a company ranks where it does.

## Solution

Changes to the Demo, all behind the existing ComLinked Service Seam, with nothing stored or sent:

1. **One Pilot Preview with the agent in it.** A new Stop, "Day 14: The member's agent finds partners", sits after the ComDash Stop and before ECCP's view. The Pilot Preview has seven Stops plus the Opening.
2. **Claim to ComDash in three clicks.** Claim email → confirm the profile → Continue with Google or the email link → ComDash. Facebook and the mobile number are gone. The claim link already went to the verified work email, so following it signs the member in. Day 1 ComDash is already filled in: the profile, the three Day-one Matches, and the three matching Figures at small numbers; the agent's two Figures read 0 with a way to start the agent.
3. **Five ComDash Figures, each with a report.** Profile views; Times you showed up in search; Times you were recommended as a match; Matches your agent found; Appointments your agent booked. Clicking a Figure scrolls to its report further down the same page.
4. **The agent talks to many and lets a person choose.** It opens 15 conversations at once; the Shortlist re-sorts by Match Score as they go; a person steps in twice (pricing, then the schedule); the agent offers the top three with their scores ("Book appointments with all three, two or one?"); the person picks; the Stop ends on the booked appointment, with one line on what comes after the Pilot.
5. **Connecting unlocks contacts, products and ComMail.** Search results and Matches show the Connection Degree. Before connecting, a profile shows its description and public basics; after, it also shows whom to contact (the admins, with title and email) and products and services. ComMail is open only between connected Companies; otherwise the button reads "Connect to message".
6. **ECCP's view, kept basic.** Three figures (profiles activated, connections between members, members using their agent), Monthly Top Companies with each company's points broken down, and the success wall.

## User Stories

**The Pilot Preview**

1. As Richard presenting to ECCP, I want one Pilot Preview that includes the AI Lead Agent, so that I don't have to switch to a second demo.
2. As Richard, I want the agent Stop between the member's ComDash and ECCP's view, so that the story runs claim → first visit → two weeks of results → the agent at work → what ECCP sees.
3. As Richard, I want the Story Bar on the agent Stop to name the day, what is happening and the Company's Seat, so that it reads like every other Stop.
4. As Richard, I want the agent shown as part of the Pilot on every Stop, so that ECCP doesn't think it is something they won't get.
5. As Richard, I want the Run of Show to cover the agent Stop and the new answers, so that I can present it without Rafael.
6. As a Chamber Leader following the Pilot Preview on my phone, I want each Stop to fit the screen, so that I can follow without zooming.

**Claim and the first visit**

7. As a member company's owner, I want to open the claim email, confirm my profile and sign in within three clicks, so that I don't give up before I'm in.
8. As a member company's owner, I want to sign in with Google or an emailed link only, so that the choice is simple.
9. As a member company's owner who follows the claim link from my work email, I want that click to sign me in, so that I don't need another sign-in email.
10. As a member company's owner, I want to land on ComDash after claiming, so that I see my results straight away and not a list I have to work through.
11. As a member company's owner on Day 1, I want ComDash already filled in with my profile, three recommended companies and my first matching figures, so that ComLinked feels alive from the first minute.
12. As ComLinked, I want every User known by an email address, so that we can reach and track each person the same way.
13. As a member company's owner, I want Matches one click away from ComDash, so that I can still work through them.
14. As a member company's owner, I want to be asked for a backup admin on my second visit, not my first, so that my first visit is all value.

**ComDash Figures**

15. As a member company, I want to see how many times my profile was viewed, so that I know who is looking at me.
16. As a member company, I want to see how many times I showed up in search, so that I know my tags work.
17. As a member company, I want to see how many times I was recommended as a match, so that I know I'm being put in front of others even when I'm not chosen.
18. As a member company using the agent, I want to see how many Matches my agent found, so that I can see what it does for me.
19. As a member company using the agent, I want to see how many appointments my agent booked, so that I can see its return.
20. As a member company, I want each Figure labelled in plain words, so that I don't have to guess what it counts.
21. As a member company, I want to click a Figure and be brought to its report on the same page, so that I see the companies behind the number.
22. As a member company, I want the profile views report to list which companies viewed me and when, so that I can follow up.
23. As a member company, I want the search report to list which companies saw me and the search words that matched, so that I know what I'm found for.
24. As a member company, I want the recommendations report to list which companies were shown me as a match and why, so that I can reach out to them.
25. As a member company, I want the agent reports to list the agent's candidates with Match Scores and the booked meetings, so that I can see its work.
26. As a member company, I want the five Figures to have grown between Day 1 and Day 14, so that the Pilot Preview shows progress.
27. As a member company, I want messages and saves still to make a company Hot or Warm, so that dropping their tiles doesn't change who looks interested.

**The AI Lead Agent**

28. As a member company, I want to tell my agent what I'm looking for in a Mandate, so that it searches for the right partners.
29. As a member company, I want my agent to talk to many matching companies at once, so that it finds the best fit and not just the first.
30. As a member company, I want to watch the Shortlist re-sort as the conversations go, so that I can see why a company rises or falls.
31. As a member company, I want to approve before my agent shares pricing, so that nothing sensitive goes out without me.
32. As a member company, I want to approve before my agent shares our schedule, so that I stay in control of my time.
33. As a member company, I want the agent to offer me the top three with their Match Scores, so that I choose whom to meet.
34. As a member company, I want to choose all three, two or one, so that I book only the meetings I want.
35. As a member company, I want to see the appointment booked at the end, so that I know the agent finished its job.
36. As Richard, I want one line answering "Can it go all the way?" (proposal, purchase order, invoice after the Pilot), so that ECCP hears the roadmap without it being built.
37. As a member company, I want the agent Stop's results to show up in my two agent Figures, so that the numbers and the story agree.

**Connections and ComMail**

38. As a member company, I want search results and Matches to show whether a company is 1st, 2nd or 3rd degree, so that I know how close we are.
39. As a member company, I want an unconnected company's profile to show only its description and public basics, so that connecting is worth something.
40. As a member company, I want a connected company's profile to show whom to contact and its products and services, so that I know the right person to reach.
41. As a member company, I want ComMail only with companies I'm connected to, so that I'm not spammed.
42. As a member company, I want "Connect to message" where I can't message yet, so that I know the way forward.
43. As a member company, I want my Daily Lead List to offer Connect or Skip for unconnected companies, so that it matches what I'm allowed to do.

**ECCP's view**

44. As ECCP's Chamber Contact, I want to see how many profiles are activated out of 1,000, so that I know how far adoption has come.
45. As ECCP's Chamber Contact, I want to see how many connections members have made with each other, so that I know the network is working.
46. As ECCP's Chamber Contact, I want to see how many members use their agent, so that I know whether the agent matters to them.
47. As ECCP's Chamber Contact, I want Monthly Top Companies to show how each company's points add up, so that the ranking is fair and explained.
48. As ECCP's Chamber Contact, I want the view kept basic, so that I can tell ComLinked what else I need during the Pilot.

## Implementation Decisions

**The Pilot Preview**

- The Stop list gains one Stop: Day 14, title along the lines of "The member's agent finds partners", Seat: the Company, screen: the agent screen. It sits between "The member, two weeks in" and the Chamber Contact's view. Stops are numbered in order, so ECCP's view and the pilot ask each move up by one; anything that refers to a Stop by number (Story Bar links, Presenter Guide, tests) follows.
- Per ADR 0011, the agent is no longer governed by the after-MVP previews switch inside the Pilot Preview. On every Stop the agent's ComDash tab, its two Figures and the agent Stop show; the switch still exists for other after-MVP previews and still starts off on Stops. In the full Demo the agent's tab is no longer marked after-MVP.
- The Run of Show gains the agent Stop's lines and answers to: "How does the agent use the score?", "Can it go all the way?", "How do new members outside your list get verified?" (they upload their company registration, checked by a person or by AI; not built).

**Claim and sign-in**

- Sign-in options: Continue with Google, Email me a sign-in link. Facebook and the mobile number option (and its one-time code step) are removed from the claim flow and from the sign-in form.
- On the claim path the email-link step is skipped: confirming the profile and choosing either option finishes the claim. Three actions: open the claim from the email → confirm the profile → choose a sign-in option.
- Finishing a claim lands on ComDash's Overview, not Matches.
- Day 1 data: ComDash on the claim day shows the claimed profile, the three Day-one Matches as recommended companies, and the three matching Figures at small non-zero counts. The agent has not run yet, so its two Figures read 0, each with a "Start your agent" link. Day 14 shows all five above zero.
- A new prompt to name a backup admin (the role already exists from the admins work; the prompt does not) appears on ComDash on the member's second visit, for example the Day 2 morning, never during the claim. It can be dismissed, and it leads to the existing team screen.

**ComDash Figures**

- The figures row becomes five tiles, in this order and wording: "Profile views", "Times you showed up in search", "Times you were recommended as a match", "Matches your agent found", "Appointments your agent booked". Each tile keeps its change against the previous period.
- The Messages, Introductions and Profile saves tiles go, and so does the Messages figure in the Interest Signals card. Messaging and saving remain Interest Signals and still decide Interest Level.
- Each Figure has a report section further down the Overview with a stable anchor; a tile is a link to its anchor and scrolls it into view. Reports: profile views (company, when); search (company, when, the matching search words or tag); recommended (company, when, Match Reason); agent Matches (candidate, Match Score, where it ended); agent appointments (company, date and time, who attends).
- Search counting follows Richard's example: a search for words that match one of the Company's tags counts as an appearance even when the name doesn't match.
- The selector that builds the tiles exposes the five Figures with their keys, labels, values and report anchors; the agent Figures read from the agent's runs, so the agent Stop and the Figures agree.

**The AI Lead Agent**

- A run takes the Mandate, finds candidates and engages 15 at once (or every candidate, if fewer).
- The **Shortlist** is the run's candidates ordered by current Match Score. Scores change as each conversation advances; the order is recomputed at each step, so a candidate can rise or fall. Ties break by name so tests are stable.
- Two approvals by a person interrupt the run: before pricing is shared, and before the schedule is shared. The existing Gate A and Gate B become these two, and silence is never approval.
- When the conversations finish, the agent offers the top three with their scores and asks: all three, two or one. With "two", the person picks which two. The choice books those appointments; each booking counts toward "Appointments your agent booked".
- The end screen shows the booked appointments and one line: what comes after the Pilot (proposal → purchase order → delivery → invoice and follow-ups).
- The agent's state stays browser-held behind the Service Seam, like the rest of the Demo (ADR 0010).

**Connections and ComMail**

- Search results and Matches show a Connection Degree tag (1st, 2nd, 3rd) computed from the existing Connections and Mutual Connections.
- A company profile has two levels: not connected shows the description and public basics; connected adds whom to contact (Company Admins with title and email) and products and services.
- Sending ComMail requires a Connection. For an unconnected company the message action becomes "Connect to message", which sends a Connection Request. The Daily Lead List offers Connect or Skip for unconnected companies and Message once connected.
- No paid messaging, credits or locked content appear anywhere.

**ECCP's view**

- Three headline figures: profiles activated (claimed Companies out of the Chamber Size of 1,000), connections between members, members who have used their agent.
- Chamber-facing wording says "activated" for a claimed profile; the glossary term stays Claim.
- Monthly Top Companies shows each company's points broken down by the existing Activity Score rules (for example connections accepted, meetings confirmed, deals, replies), and the parts add up to the total. Claiming a profile earns no points today; whether it should is a choice left for the user, not part of this build.
- The success wall stays. Nothing else is added.

## Testing Decisions

- A good test drives the Demo the way a person would, through the Service Seam's actions, and checks what a person would see through its selectors. It never reaches into private state or component internals, so a rewrite behind the seam keeps the tests green.
- **The ComLinked Service Seam** (the simulation's actions, state and selectors) carries nearly all the tests, next to the existing ~300 in the simulation's test file. New or changed tests:
  - The Pilot Preview has seven Stops plus the Opening; the agent Stop is Day 14, the Company's Seat, between the ComDash Stop and the Chamber Contact's; the agent shows on every Stop with the previews switch off.
  - A claim finishes in three actions, with either sign-in option, and lands on ComDash; no Facebook or mobile option exists.
  - Day 1 ComDash has the profile, three recommended companies, three non-zero matching Figures and the agent's two at 0; Day 14 has all five above zero and the matching three larger.
  - The five Figures have the agreed labels in order, each with a report anchor; a tag-matching search counts as an appearance; messages and saves still make a company Hot or Warm.
  - An agent run engages 15 candidates; the Shortlist re-sorts as scores change (one case where a lower candidate overtakes); both approvals block until a person decides; the top three are offered; choosing one, two or three books that many appointments and raises the Figure by the same amount.
  - Unconnected profiles hide contacts and products; connected ones show them; ComMail to an unconnected company is refused and offers "Connect to message"; Degree tags are right for a 1st, a 2nd and a 3rd degree company.
  - ECCP's three figures count correctly, and each top company's points breakdown sums to its total.
- **The Pilot Preview end-to-end test**, at a phone viewport, gains one walk: claim in three clicks → ComDash → click a Figure and its report is in view → the agent Stop through to a booked appointment → ECCP's view with a points breakdown. The existing accessibility checks cover the new Stop.
- **Component tests**, only for rendering-only rules, such as the five tile labels (prior art: the summary cards and signals tab tests).
- Prior art: the Pilot Preview tests in the simulation test file (Stops, Seats, the previews switch), the Pilot Preview Playwright spec and its demo helpers.
- Every commit stays green on `pnpm lint && pnpm type:check && pnpm test && pnpm build`.

## Out of Scope

- Locked or greyed reports for unpaid members, paid ComMail and message credits, any pricing: the Demo stays free (ADR 0008, pricing off since 2026-11-18).
- ECCP's 10% revenue share and white-label licensing: business terms, not Demo features.
- The agent past the appointment (proposal, purchase order, delivery, invoice, follow-ups): one line of text only.
- Verifying new members outside ECCP's list by uploading a company registration: an answer in the Run of Show only.
- Connections between chambers.
- Changes to Asks; the profile's "looking for" side and its on/off switch are not changed in this round.
- Changes to the MVP Build Plan document itself (ADR 0011 records the scope change; revising the plan is separate).
- The GEESE work from the same call.

## Further Notes

- Richard turns the finished Demo into his own slide deck for ECCP; tell him when it is on the Vercel link.
- Unknown at writing: whether the 1–5 December meeting with ECCP took place and what ECCP said. Fold any feedback in before building if it exists.
- Wording for the agent Stop title, the report headings and the "after the Pilot" line can be tuned by the executer; the five Figure labels are fixed.
- Assumption stated in the grilling and not contradicted: messages and saves remain Interest Signals and still drive Interest Level; only their tiles go.
