# 02 — The agent Stop and the Shortlist

**What to build:** the Pilot Preview gains a Stop, "Day 14: The member's agent finds partners", from the Company's Seat, between the member's ComDash and ECCP's view. The AI Lead Agent shows as part of the Pilot everywhere (ADR 0011). In the Stop, Kalayaan Foods' agent takes its Mandate, talks to up to 15 Companies at once, and the Shortlist re-sorts by Match Score as the talks go. A person approves twice: before pricing is shared, then before the schedule is. The agent offers the top three with their Match Scores and asks "Book appointments with all three, two or one?"; the person chooses; the Stop ends on the booked appointments and one line on what comes after the Pilot. The bookings raise "Appointments your agent booked". The Run of Show covers the new Stop.

**Spec:** `docs/specs/2026-12-21-richard-nov22-demo-changes.md`. Read these sections:

- Solution, points 1 and 4
- User stories 1–6 and 28–37
- Implementation Decisions: "The Pilot Preview" and "The AI Lead Agent"
- Testing Decisions: the Pilot Preview and agent bullets

**Blocked by:** 01 — Claim to ComDash in three clicks, and the five ComDash Figures (the agent Figures and their reports must exist for the Stop to feed them).

**Status:** done

- [ ] The Pilot Preview has the Opening plus seven Stops; the new Stop is fifth: Day 14, the Company's Seat, the agent screen, with a Story Bar like every other Stop
- [ ] ECCP's view and the pilot ask move to Stops 6 and 7, and every Story Bar link, Presenter Guide entry and test that names a Stop by number follows
- [ ] With the after-MVP previews switch off (as on every Stop), the agent's ComDash tab, its two Figures and the agent Stop all show; the tab is no longer marked after-MVP; the switch still governs other after-MVP previews
- [ ] An agent run engages up to 15 candidates at once (every eligible candidate if fewer); eligible means claimed, agent on and not silent, as today
- [ ] The Shortlist orders the engaged candidates by current Match Score; scores change as each talk advances; at least one candidate visibly overtakes another during the Stop; ties break by name
- [ ] The run pauses twice for a person: approve sharing pricing, then approve sharing the schedule; silence never approves; declining either ends the run politely with no booking
- [ ] When talks finish, the agent offers the top three with Match Scores and the choice all three, two or one; with two, the person picks which two; with one, which one
- [ ] The choice books exactly that many appointments, shown with company, date and time and who attends; "Appointments your agent booked" and "Matches your agent found" agree with the run
- [ ] The end shows one line: after the Pilot the agent can carry a deal on (proposal, purchase order, delivery, invoice and follow-ups); nothing past the appointment is built
- [ ] The Run of Show gains the agent Stop's script and answers to "How does the agent use the score?", "Can it go all the way?" and "How do new members outside your list get verified?"
- [ ] The Pilot Preview walk in Playwright continues through the agent Stop to a booked appointment, at a phone viewport, and the new Stop passes axe
- [ ] Meets the code quality points in its prompt, with the result reported

## Happy paths

- From Stop 4 (Day 14 ComDash), the Story Bar leads to Stop 5, "The member's agent finds partners". The Mandate reads like "Looking for a packaging supplier, 5,000 units a month".
- Start: 15 talks open; the Shortlist lists them with Match Scores. Step or Play: scores move and the order re-sorts; one company rises from fourth to first after it confirms capacity.
- The pricing approval appears; approve. Talks go on; the schedule approval appears; approve.
- "These are the top three. Book appointments with all three, two or one?" Choose all three: three appointments booked. The end line about after the Pilot shows.
- Back on ComDash (Stop 4 or the full Demo): "Appointments your agent booked" includes the three, and its report lists them.
- The Story Bar on Stop 5 leads to Stop 6, ECCP's view.
- Full Demo, agent screen: the same run works outside the Pilot Preview.

## Sad paths

- Decline the pricing approval: the run says the talks stop there, books nothing, and offers to restart; the Figures don't move.
- Leave an approval unanswered and press Play: the run waits; nothing is shared.
- Choose two, then pick only one company: booking stays disabled until two are picked.
- Fewer than 15 eligible candidates (an unusual Mandate): the agent engages all of them and says how many; fewer than three left at the end offers only those.
- No eligible candidate: the agent says it found none and suggests changing the Mandate; nothing is booked.
- Restarting the Stop from the Story Bar resets the run to its start.
- Reduced motion: the Shortlist re-sorts without animation, and the new order is announced politely to screen readers once per step, not on every score change.
- At 360 and 390 pixels the Shortlist, approvals and choice fit with no sideways scroll.
- The after-MVP previews switch turned on in the full Demo changes nothing about the agent.

## Executer prompt

```
Goal
You are the executer for ticket 02 of three in the ComLinked Demo. Add a fifth Pilot Preview Stop where Kalayaan Foods' AI Lead Agent talks to up to 15 Companies at once, ranks them live in the Shortlist by Match Score, pauses for a person twice (pricing, then schedule), offers the top three and books the appointments the person chooses. Make the agent part of the Pilot everywhere, per ADR 0011. Richard Caballero presents this to ECCP and builds his slide deck from it.

Context
Repo: /Users/rafaeliiiprudente/Documents/coding projects/Comlinked. Branch: feat/richard-nov22-demo, created by ticket 01. Stay on it.
Read first, in this order:
- CLAUDE.md, AGENTS.md
- CONTEXT.md, especially AI Lead Agent, Shortlist, Match Score, Mandate, Fit Score, ComDash Figures, and "Showing ComLinked" (Stop, Seat, Story Bar, Presenter Guide, Run of Show)
- docs/adr/0010-client-side-product-simulation.md and docs/adr/0011-ai-lead-agent-in-pilot-scope.md
- the whole of docs/specs/2026-12-21-richard-nov22-demo-changes.md
- this ticket file, .scratch/richard-nov22/issues/02-agent-stop-and-shortlist.md, including its happy and sad paths
- the Outcome of ticket 01 in .scratch/richard-nov22/issues/01-claim-to-comdash-and-five-figures.md
- docs/presentations/2026-11-17-pilot-preview-run-of-show.md
Why: on the 2026-11-22 call Richard found the Demo split into two (with and without the agent) and asked how the agent uses its score if it can't know the score before it talks. His answer: talk to many at once, let the ranking change as it learns, then let the owner choose whom to meet.
What exists today:
- Stops are in src/services/comlinked/preview.ts: Opening, then Day 0 member list, Day 1 claim, Day 2 morning digest, Day 14 ComDash, Day 14 ECCP's view (with a side step to the Community Manager's Seat), and the pilot ask. Tests open Stops by number (openStop(n)) in src/services/comlinked/simulation.test.ts and e2e/pilot-preview.spec.ts.
- Every Stop sets the Later items pricing and previews off. The agent's ComDash tab is marked afterMvp in src/components/product/comdash/tabs.ts and shows only when laterItemShown("previews"). The Presenter Guide is src/components/product/demo-guide.tsx.
- agentRunFor(type, need) in simulation.ts scores candidates in seven categories (the Match Score), keeps the top three eligible ones (claimed, agent status, not silent), and talks to only the first (chosen). agentSteps builds one conversation; Gate A ("share confidential information?") and Gate B ("confirm the meeting?") pause it; agentDecide records a person's decision; agentBook books one meeting. The screen is src/components/product/screens/agent.tsx.
- Ticket 01 made the two agent Figures read the agent's runs and bookings, with reports on ComDash's Overview.
Precondition: run git status and git log. Ticket 01's commits must be on the branch. Untracked files under .scratch/ are expected; leave them. If anything under src/ or e2e/ is modified, stop and tell the user.

Scope
Modify:
- src/services/comlinked/types.ts, data.ts, simulation.ts, simulation.test.ts, preview.ts; index.ts only to export new seam functions
- src/components/product/screens/agent.tsx, and split it into smaller components under src/components/product/agent/ if it passes about 300 lines
- src/components/product/comdash/tabs.ts, src/components/product/demo-guide.tsx, src/components/product/story-bar.tsx only where Stop numbers or the previews switch need it
- src/app/app/product.css for new parts only, with existing tokens
- e2e/pilot-preview.spec.ts, e2e/demo-helpers.ts, e2e/product-smoke.spec.ts, e2e/a11y.spec.ts
- docs/presentations/2026-11-17-pilot-preview-run-of-show.md
Leave untouched:
- the claim, the five Figures' wording and reports (ticket 01), except reading the bookings
- connections, company profiles, ComMail and ECCP's view (ticket 03)
- the website, docs/mockup, docs/design-system, CONTEXT.md and the ADRs

Approach
Use test-driven-development: Vitest at the Service Seam first, then Playwright. Use systematic-debugging for failures, verification-before-completion before you report, and requesting-code-review once at the end. Project skills: testing-unit, testing-e2e, nextjs-app-router, shadcn-ui, tailwind-v4, coding-standards. Make the change easy, then make the easy change.
Step 1, the run at the seam (prefactor). Change the run from one conversation to many: engage up to 15 eligible candidates (all if fewer), each with its own progress and a Match Score that changes as its talk advances, deterministically, so tests are stable. Add a Shortlist seam function: engaged candidates by current Match Score, ties by name. Arrange the data so one candidate overtakes another during the run, and check that the Stop's Mandate on Day 14 yields at least 15 eligible candidates; if not, adjust the Example Companies' tags or claim and agent status in data.ts, without changing Kalayaan Foods' Matches, Daily Lead List or search. Vitest first: 15 engaged; order changes between two steps; tie-break; fewer-than-15 and none cases. Commit when green.
Step 2, approvals and the choice. Gate A becomes "share pricing?" and Gate B "share the schedule?"; silence never approves; declining ends the run with no booking. When talks finish, offer the top three; an action books all three, a chosen two or a chosen one, each booking a meeting with company, date and time and attendees, and feeding the agent Figures. Vitest: each choice books the right count; decline paths; Figures agree with the run. Commit when green.
Step 3, the screen. Show the Mandate, the Shortlist re-sorting (reduced motion: no animation; one polite announcement per step), the two approvals, the choice and the booked appointments, with the one line about after the Pilot. Reuse the existing agent screen's parts and App Mode components. Commit when green.
Step 4, the Stop and ADR 0011. Insert the Stop fifth in preview.ts (Day 14, the Company's Seat, the agent screen, a title like "The member's agent finds partners"), and update everything that names Stops by number. Make the agent independent of the previews switch: its tab is no longer afterMvp and shows on every Stop; the switch still governs the other after-MVP previews. Vitest: seven Stops, order and Seats; the agent shows with previews off. Commit when green.
Step 5, the walk and the Run of Show. Extend e2e/pilot-preview.spec.ts at a phone viewport through Stop 5 to a booked appointment and on to Stop 6; add the Stop to the axe checks. Add the Stop's script and the three answers to the Run of Show. Commit when green.
Step 6, close out. Write an Outcome section at the end of this ticket file: what changed, commits, test counts, differences from the spec and why, and choices left for the user (for example the exact Stop title and Mandate wording).

Acceptance criteria
- Every checkbox in this ticket file is met, and every happy and sad path in it holds.
- Clean: each unit has one job and an honest name; the old one-conversation path is removed, not left beside the new one; no any, non-null ! or silencing as; "use client" only on interactive leaves.
- Maintainable: the Stop list stays the one source for Stop numbers and Seats, and nothing else hard-codes a Stop number; the Shortlist order comes from one seam function that the screen and tests both read; the engagement limit of 15 is one named constant.
- Scalable: changing the engagement limit or adding an approval changes one place; split agent.tsx and any rebuilt file past about 300 lines.
- Limits: build nothing past the booked appointment; no shared abstraction without a present use; no refactoring outside Scope.
- Run the coding-standards skill on your diff before review and report its result.

Verification
- pnpm lint && pnpm type:check && pnpm test && pnpm build must pass before each commit.
- Port 3000 is another project: run browser tests with PLAYWRIGHT_PORT=3111 pnpm test:e2e, with --workers=3 after heavy work. A ComLinked dev server is often running on port 3001 and holds .next; leave it alone and run pnpm build in a scratch copy (rsync without .next, node_modules, .git, test-results and .scratch; symlink node_modules).
- The homepage axe check and the website ring test are known flakes: rerun them alone before treating them as real. Never edit source files during a full browser run. If a full run loses tests to timeouts, rerun with --last-failed --workers=1 and report "all passed, not in one run".
- Walk Stop 4 → Stop 5 → Stop 6 by eye at 390 pixels wide, once with reduced motion.

Guardrails
- Conventional Commits, grouped by step. Run git branch --show-current in the same command as every git commit and stop if it prints main. Check git log before each commit, since other sessions share this checkout.
- Commit when green; never push.
- Nothing is stored or sent; no new dependencies; the Demo stays free, with no prices, tiers or locked content.
- A person always decides: no step shares pricing or the schedule, or books, without an explicit choice.
- If the spec and the code disagree in a way this prompt doesn't settle, choose the reading closest to the spec, record it in the Outcome, and carry on.
```

## Outcome

Built 2026-12-21 by hand in the main session (not the /implement-feature pipeline), one commit.

**What changed**

- The agent run is now many talks at once: up to `AGENT_ENGAGE_LIMIT` (15) eligible candidates, played in `AGENT_ROUNDS` (6) rounds. Each candidate's Match Score is its desk score plus the qualification points its talk earns, so the Shortlist (`agentShortlist`, ties by name) re-sorts as rounds play. The fourth company confirms capacity in round 3 and rises to first.
- Two approvals, from `AGENT_APPROVALS`: pricing before round 3, the schedule before round 5. Silence never approves, and declining either stops the talks with nothing booked.
- When talks finish, the agent offers the top three (`agentOffer`) and asks "all three, two or one". Booking stays off until exactly that many are picked. Each booking gets its own slot and attendees and feeds "Appointments your agent booked".
- The old one-conversation run is gone: `agentSteps`, `agentFinal`, `bandOf`, the gates A/B, the handoff package tabs, `AGENT_STAGES`, `AGENT_CATS` and their CSS.
- The screen is split into `src/components/product/agent/` (Mandate form, Shortlist, approvals, offer and booked). The Shortlist announces the leader politely once per round and has no animation.
- Stop 5, "Day 14 · The member’s agent finds partners", sits between ComDash and ECCP's view; ECCP's view is Stop 6 and the ask Stop 7.
- ADR 0011: the agent's ComDash tab, card and screen show with the previews switch off. The switch still governs the team dashboard and the Engine, and the "Preview: after the MVP" tag is gone.
- The Run of Show has the agent Stop and the three answers.

**Differences from the spec, and why**

- The Stop's Mandate is "Grocery retailers for our banana chips and frozen lumpia", and the agent talks to all **13** eligible companies, not 15. No packaging Mandate has 15 claimed companies with an agent on without changing Kalayaan's Matches. The user chose this on 2026-12-21. The limit stays 15, so a larger network reaches it.
- The capacity line reads "Confirmed it can take 5,000 packs a month", since the Mandate seeks buyers.

**Tests:** 440 unit tests pass (5 skipped). The browser tests in pilot-preview, demo-rules, product-smoke and a11y pass after fixes. They include a phone walk Stop 4 → 5 → booked → 6, the two-picks and decline sad paths, and axe on every Stop. Lint, type-check and the build pass.

**Choices left for the user**

- The Stop title and the Mandate wording.
- The slot times (Tue 10:00, Wed 2:00, Thu 10:30, Manila time).
- Whether the full Demo's preset run, booked two weeks in, should also use the grocery Mandate.
