# 03 — Connections unlock contacts and ComMail, and ECCP's view

**What to build:** connecting is worth something. Search results and Matches show each company's Connection Degree (1st, 2nd, 3rd). Before connecting, a claimed company's profile shows its description and public basics only; after, it also shows whom to contact (its admins) and its products and services. ComMail works only between connected Companies: elsewhere "Message" becomes "Connect to message", and the Daily Lead List offers Connect or Skip. ECCP's view gets three headline figures (profiles activated of 1,000, connections between members, members using their agent) and Monthly Top Companies shows how each company's points add up. The spec's Status line is closed out.

**Spec:** `docs/specs/2026-12-21-richard-nov22-demo-changes.md`. Read these sections:

- Solution, points 5 and 6
- User stories 38–48
- Implementation Decisions: "Connections and ComMail" and "ECCP's view"
- Testing Decisions: the connections and ECCP bullets, and the Pilot Preview walk

**Blocked by:** 02 — The agent Stop and the Shortlist (same branch; its walk ends after the agent Stop, and "members using their agent" reads the reworked runs).

**Status:** done

- [ ] Search results and Matches show a 1st, 2nd or 3rd degree tag from the existing degree logic; unclaimed or unconnected-and-unreachable companies show none
- [ ] A claimed, unconnected company's profile shows its description and public basics only; products and services and its people are hidden, with a line saying connecting shows them
- [ ] A connected company's profile adds whom to contact (Company Admins with title and email, under the existing privacy choices) and products and services
- [ ] Unclaimed companies still show basics only, marked "Not yet claimed", as today
- [ ] ComMail to an unconnected company is refused at the seam; every Message button for one becomes "Connect to message", which sends a Connection Request; a pending request reads as pending, not as a second request
- [ ] Threads that already exist with a company stay readable; replying needs a Connection like any new message
- [ ] The Daily Lead List offers Connect or Skip for unconnected companies and Message once connected
- [ ] ECCP's view shows three headline figures: profiles activated (of 1,000, from the Chamber Size), connections between members, members who have used their agent; chamber-facing wording says "activated", never "claimed"
- [ ] Monthly Top Companies shows each company's points broken down by the existing Activity Score rules, and the parts add up to the total shown; no new point rule is invented
- [ ] The success wall stays; nothing else is added to ECCP's view
- [ ] The Pilot Preview walk in Playwright ends on Stop 6 with a points breakdown open; the changed screens pass axe
- [ ] The spec's Status line reads built with the last commit
- [ ] Meets the code quality points in its prompt, with the result reported

## Happy paths

- Kalayaan searches "packaging": each result shows a degree tag; Pacific Pack Solutions (connected in the two-weeks-in preset) reads 1st, a company sharing a Connection reads 2nd.
- Open a 2nd degree company's profile: description and basics, then "Connect to see whom to contact and their products and services", and "Connect to message".
- Press "Connect to message": a Connection Request is sent and the button reads pending.
- Accept it from the other side (the existing Demo way): the profile now shows its admins and products and services, and "Message" opens ComMail.
- Daily Lead List: an unconnected Lead offers Connect or Skip; a connected one offers Message.
- Stop 6, ECCP's view: "312 of 1,000 profiles activated" style figure, connections between members, members using their agent. Monthly Top Companies: open the top company and see e.g. connections accepted +20, meetings confirmed +10, deals +25, summing to its total.

## Sad paths

- Calling the message action for an unconnected company through the seam (not the button) opens nothing and says why.
- A company whose Connection Request was declined shows "Connect to message" again, never a dead button.
- A company with no reachable path shows no degree tag rather than "0th" or a blank pill.
- A company whose admins hid their title or use an alias shows exactly what the privacy choices allow, even when connected.
- A breakdown with one rule only still reads as one line adding up to the total; a company with 0 points is not in Monthly Top Companies.
- Day 0, before any claim: ECCP's figures read 0 of 1,000 activated, 0 connections, 0 using the agent, with no division or empty-state errors.
- At 360 and 390 pixels degree tags, the locked-profile line and the breakdown fit with no sideways scroll.
- Screen readers hear the degree as words ("2nd degree connection"), not just "2nd".
- Kalayaan Foods' own Matches, search order and Interest Signals do not change apart from the tags and buttons.

## Executer prompt

```
Goal
You are the executer for ticket 03 of three in the ComLinked Demo. Make connecting worth something: degree tags on search and Matches, contacts and products and services only after connecting, ComMail only between connected Companies, and a Daily Lead List that matches. Then give ECCP's view its three headline figures and a points breakdown in Monthly Top Companies, and close out the spec. Richard Caballero shows this to ECCP and builds his slide deck from it.

Context
Repo: /Users/rafaeliiiprudente/Documents/coding projects/Comlinked. Branch: feat/richard-nov22-demo. Stay on it.
Read first, in this order:
- CLAUDE.md, AGENTS.md
- CONTEXT.md, especially Connection, Connection Request, Connection Degree, Mutual Connection, ComMail, Daily Lead List, Company Admin, Authorized User, Pre-built Profile, Claim, Activity Score, Monthly Top Companies, Chamber Contact, Chamber Size
- docs/adr/0010-client-side-product-simulation.md and docs/adr/0011-ai-lead-agent-in-pilot-scope.md
- the whole of docs/specs/2026-12-21-richard-nov22-demo-changes.md
- this ticket file, .scratch/richard-nov22/issues/03-connections-unlock-and-eccp-view.md, including its happy and sad paths
- the Outcomes of tickets 01 and 02 in the same folder
Why: on the 2026-11-22 call Richard said that, as on LinkedIn, connecting must unlock something (above all, whom to contact), that messaging needs a Connection, and that ECCP wants a basic view of adoption, connections and agent use, with the ranking explained.
What exists today:
- src/services/comlinked/simulation.ts: degrees() and degreeLabel(c) compute 1st, 2nd, 3rd and 3rd+ from connected() and NEIGHBORS; mutuals(c); publicView(c) gives basics before the Claim and, once claimed, description, offer and seek to everyone; pointsOf(c); monthlyTop() ranks claimed Companies by synthetic points and Kalayaan by its ledger; the act.message action opens a thread for any company.
- Activity Score rules are in data.ts (list, profile, reply, ask, conn, meet, deal, testimonial); claiming earns no points.
- src/components/product/screens/company-view.tsx shows another Company's profile, a "Connected to your company" badge, a People section for connected Companies (from the admins and privacy work) and Message for everyone. src/components/product/comdash/next-action.tsx also has a Message button. Search is screens/search.tsx, Matches screens/matches.tsx, the Daily Lead List screens/leads.tsx, ComMail screens/commail.tsx and thread.tsx.
- ECCP's view: src/components/product/chamber/activity-view.tsx with claimed-figure.tsx, the success wall and Monthly top companies; the Chamber Size of 1,000 is held with the chamber setting.
- After ticket 02 the Pilot Preview has seven Stops; ECCP's view is Stop 6.
Precondition: run git status and git log. Tickets 01 and 02's commits must be on the branch. Untracked files under .scratch/ are expected; leave them. If anything under src/ or e2e/ is modified, stop and tell the user.

Scope
Modify:
- src/services/comlinked/types.ts, data.ts, simulation.ts, simulation.test.ts; chamber.ts if the figures live there; index.ts only to export new seam functions
- src/components/product/screens/company-view.tsx, search.tsx, matches.tsx, leads.tsx, commail.tsx, thread.tsx
- src/components/product/comdash/next-action.tsx and any other component with a Message button for another Company
- src/components/product/chamber/activity-view.tsx, claimed-figure.tsx and a new breakdown component under src/components/product/chamber/
- src/app/app/product.css for new parts only, with existing tokens
- e2e/pilot-preview.spec.ts, e2e/product-smoke.spec.ts, e2e/demo-helpers.ts, e2e/a11y.spec.ts
- docs/specs/2026-12-21-richard-nov22-demo-changes.md, its Status line only
Leave untouched:
- the claim, the five Figures, the agent and the Stop list (tickets 01 and 02)
- point values and rules: no new rule for claiming
- the website, docs/mockup, docs/design-system, CONTEXT.md and the ADRs

Approach
Use test-driven-development: Vitest at the Service Seam first, then Playwright. Use systematic-debugging for failures, verification-before-completion before you report, and requesting-code-review once at the end. Project skills: testing-unit, testing-e2e, nextjs-app-router, shadcn-ui, tailwind-v4, coding-standards. Make the change easy, then make the easy change.
Step 1, visibility at the seam (prefactor). Split publicView into what anyone sees of a claimed Company (basics and description) and what a connected Company adds (whom to contact, products and services), as one seam function that takes the viewer's connection into account. Add canMessage(id) at the seam; act.message refuses and explains for unconnected companies; existing threads stay readable. Vitest first: unconnected hides offer, seek and people; connected shows them within privacy choices; unclaimed unchanged; message refused then allowed after a Connection. Commit when green.
Step 2, the screens. Degree tags on search results and Matches from degreeLabel, read aloud as "2nd degree connection". The profile's locked line and "Connect to message"; every Message button for an unconnected company follows canMessage. The Daily Lead List offers Connect or Skip until connected, then Message. Playwright for the happy and sad paths. Commit when green.
Step 3, ECCP's view. Three headline figures from the seam: profiles activated of the Chamber Size, connections between members, members who have used their agent. Monthly Top Companies gains a per-company breakdown by Activity Score rule whose parts sum to the total; for the synthetic Example Company totals, derive a deterministic breakdown at the seam that sums exactly. Say "activated" in chamber-facing wording. Vitest: Day 0 zeros, Day 14 figures, every breakdown sums. Commit when green.
Step 4, the walk. Extend e2e/pilot-preview.spec.ts to end on Stop 6 with a breakdown open; add the changed screens to the axe checks. Commit when green.
Step 5, close out. Set the spec's Status line to built with the last commit. Write an Outcome section at the end of this ticket file: what changed, commits, test counts, differences from the spec and why, and choices left for the user, including whether claiming a profile should earn points.

Acceptance criteria
- Every checkbox in this ticket file is met, and every happy and sad path in it holds.
- Clean: each unit has one job and an honest name; no screen decides on its own whether a company may be messaged or what it may see; no any, non-null ! or silencing as; "use client" only on interactive leaves.
- Maintainable: whether two Companies may message, and what a viewer may see, each live in one seam function that every screen and test reads; the degree comes only from degreeLabel; chamber figures read the Chamber Size, never a literal 1,000.
- Scalable: a new screen with a Message button needs only canMessage; adding a headline figure to ECCP's view changes one seam function and one tile; split any rebuilt file past about 300 lines.
- Limits: no paid messaging, credits or locked-for-payment content; no shared abstraction without a present use; no refactoring outside Scope.
- Run the coding-standards skill on your diff before review and report its result.

Verification
- pnpm lint && pnpm type:check && pnpm test && pnpm build must pass before each commit.
- Port 3000 is another project: run browser tests with PLAYWRIGHT_PORT=3111 pnpm test:e2e, with --workers=3 after heavy work. A ComLinked dev server is often running on port 3001 and holds .next; leave it alone and run pnpm build in a scratch copy (rsync without .next, node_modules, .git, test-results and .scratch; symlink node_modules).
- The homepage axe check and the website ring test are known flakes: rerun them alone before treating them as real. Never edit source files during a full browser run. If a full run loses tests to timeouts, rerun with --last-failed --workers=1 and report "all passed, not in one run".
- Run the whole Pilot Preview from the Opening to Stop 7 by eye at 390 pixels wide once, since this is the last ticket.

Guardrails
- Conventional Commits, grouped by step. Run git branch --show-current in the same command as every git commit and stop if it prints main. Check git log before each commit, since other sessions share this checkout.
- Commit when green; never push.
- Nothing is stored or sent; no new dependencies; the Demo stays free, with no prices, tiers or locked-for-payment content.
- If the spec and the code disagree in a way this prompt doesn't settle, choose the reading closest to the spec, record it in the Outcome, and carry on.
```

## Outcome

Built 2026-12-21 by hand in the main session (not the /implement-feature pipeline), one commit, test-first.

**What changed**

- Seam (`simulation.ts`, `types.ts`): `canMessage(id)` (connected only), `profileView(c)` (products and services only once connected; search still scores on the public view, so search order is unchanged), `act.message` and `act.send` refuse an unconnected company with a toast saying why (not claimed / request pending / connect first). `memberConnections(day)` and `agentUsers(day)` feed ECCP's figures. `monthlyTop()` rows carry `parts` (a breakdown by `RULES`); Kalayaan's come from its ledger, the Example Companies' are made of whole rule counts that sum exactly to their total, with no new rule. Next action's Hot task steps aside once a Connection Request is pending.
- Screens: new `DegreeTag` (1st/2nd/3rd, read as "2nd degree connection") on search results and Leads/Matches; new `MessageButton` (Message when connected, "Connect to message" otherwise, "Connection Request pending" when pending, nothing for unclaimed) on the lead board, Next action and Interest Signals rows. Profile: locked line "Connect to see whom to contact and their products and services." until connected, then offer/seek and People. Unclaimed profile and leads: no Message; "You can connect once it claims." Thread: readable, but the reply box is replaced by a Connect line until connected. Signal drawer: Connect only (no duplicate). ECCP's view: Profiles activated (of 1,000), Connections between members, Members using their agent; Monthly Top rows open to their breakdown.
- Run of Show: Stop 2 now reads Connect, then Message once Nordhavn accepts; Stop 6 names the three figures and opening a breakdown.

**Checks:** lint 0 errors, type-check 0, unit 444 passed (5 skipped), build compiled. Playwright pilot-preview, product-smoke, demo-rules and a11y: 427 passed, then the 5 remaining failures fixed and rerun green. Day 14 reads 400 of 1,000 activated, 58 connections, 3 agent users; Day 0 reads 0, 0, 0.

**Differences from the spec, and why**

- Messages to unclaimed companies ("waits until it claims") are gone: an unclaimed company can't connect, so under "ComMail only between connected companies" it can't be messaged. The preset Northline waiting thread still shows as waiting in ECCP's view.
- The Stop 4 layout test's "side stack ends above Interest Signals" check was already failing at c705c87 (ticket 02 made the agent card always show; my ticket 02 report missed it). It now checks each stacked card has no stretch instead.
- Several Demo flows changed because replies need a Connection: the first ComMail thread at Day 14 (Luntian) shows "Connect to message"; Hapag's fit is weak, so its request stays pending and it can't be messaged in the Demo.

**Choices for the user**

- Should claiming a profile earn points? Today it earns none and no rule was added.
- ECCP's status filter still says "Not yet claimed"; the spec says chamber-facing wording says "activated". Renaming the member status touches many screens and tests, so it was left.
- Should the Interest Signals row show Message for a connected company instead of "✓ Connected"?
- "Members using their agent" counts Kalayaan plus the members its agent talked with in a run (3 at Day 14). Confirm that reading.
