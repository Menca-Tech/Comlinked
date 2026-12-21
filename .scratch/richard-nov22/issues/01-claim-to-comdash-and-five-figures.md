# 01 — Claim to ComDash in three clicks, and the five ComDash Figures

**What to build:** a member company claims its profile in three clicks (the claim email → confirm the profile → Continue with Google or Email me a sign-in link) and lands on ComDash, already filled in. Facebook and the mobile number are gone from every sign-in. ComDash's top row becomes the five ComDash Figures with plain labels, and clicking one scrolls to its report further down the page. The Messages, Introductions and Profile saves tiles go. On the member's second visit, ComDash asks it to name a backup admin. The new branch also gets the glossary edits, ADR 0011 and the spec committed.

**Spec:** `docs/specs/2026-12-21-richard-nov22-demo-changes.md`. Read these sections:

- Solution, points 2 and 3
- User stories 7–27
- Implementation Decisions: "Claim and sign-in" and "ComDash Figures"
- Testing Decisions: the claim, Day 1, Figures and Pilot Preview walk bullets

**Blocked by:** None — can start immediately. First of three sessions, run in order on one branch.

**Status:** ready-for-agent

- [ ] Sign-in anywhere in the Demo offers only "Continue with Google" and "Email me a sign-in link"; no Facebook, no mobile number, no one-time code step
- [ ] On the claim path, opening the claim, confirming the profile and choosing either option finishes the claim in three actions, with no "Open the sign-in link" step
- [ ] Finishing a claim lands on ComDash's Overview, not Matches; Matches is one click from ComDash
- [ ] Day 1 ComDash shows the claimed profile, the three Day-one Matches as recommended companies, the three matching Figures above zero, and the agent's two Figures at 0 each with a "Start your agent" link
- [ ] The top row is exactly five tiles, in order: "Profile views", "Times you showed up in search", "Times you were recommended as a match", "Matches your agent found", "Appointments your agent booked", each with its change against the previous period
- [ ] Each tile links to its report's anchor on the Overview and scrolls it into view; the five reports list what the spec says (company and when; plus the matching search words; plus the Match Reason; candidates with Match Scores; booked meetings)
- [ ] A search whose words match one of the Company's tags counts as a search appearance even when the name doesn't match
- [ ] The agent's two Figures read from the agent's existing runs, so a run started from the agent screen changes them
- [ ] Messages, Introductions and Profile saves tiles are gone, and so is the Messages figure in the Interest Signals card; messages and saves still decide Hot and Warm
- [ ] Day 14 shows all five Figures above zero and the matching three larger than on Day 1
- [ ] A newly claimed Company has only its primary admin; on its second visit (the Day 2 morning or later) ComDash shows a dismissible prompt to name a backup admin with their name, job title and work email; saving adds them as backup admin (nothing is sent) and they then show on the people page; it never appears during the claim. The two-weeks-in preset already has Marco Dizon as backup admin, as if named after the prompt
- [ ] `CONTEXT.md`, ADR 0011 and the spec are committed on the branch in the first commit
- [ ] Meets the code quality points in its prompt, with the result reported

## Happy paths

- Pilot Preview, Stop 2 (Day 1, the Company's Seat): the claim message → "Claim your profile" → "Check your company profile" → confirm → "Continue with Google" → ComDash Overview. Three clicks after the message.
- Same, choosing "Email me a sign-in link": still lands on ComDash with no extra step, because the claim link already came to the work email.
- Day 1 ComDash: Kalayaan Foods' profile, Maple Bay Grocers, Pacific Pack Solutions and Nordhavn as recommended companies, small counts for views, search and recommendations, and the agent's two at 0 with "Start your agent".
- Click "Times you showed up in search": the page scrolls to the search report, which lists who saw Kalayaan and the words that matched, e.g. a tag match.
- Stop 4 (Day 14): all five Figures above zero; the matching three have grown.
- Full Demo, two weeks in: start an agent run from the agent screen and book; "Appointments your agent booked" goes up.
- Day 2 morning: the backup admin prompt shows on ComDash; filling in a name, title and work email and saving adds the backup admin, who then shows on the people page; dismissing instead hides the prompt.

## Sad paths

- No screen, on the claim path or the marketing sign-in form, shows Facebook, a phone field or a one-time code.
- A Figure at 0 still shows its tile and an empty report line ("No profile views yet"), never a blank section.
- Clicking a tile with reduced motion jumps to the report without a smooth scroll; focus moves to the report's heading.
- Pressing a tile with the keyboard (Enter) scrolls and moves focus the same way.
- At 360 and 390 pixels the five tiles fit with no sideways scroll; long labels wrap.
- The backup admin prompt never shows on Day 1 or inside the claim, and once dismissed it stays dismissed for the session.
- A company that already has a backup admin never sees the prompt.
- Saving with an empty name or an email that isn't an email shows the field's error and adds no one.
- Interest Level stays the same as before for every company in the two-weeks-in preset.
- Every existing test that counted six tiles or clicked Facebook or the mobile number is updated to the new behaviour, not deleted.

## Executer prompt

```
Goal
You are the executer for ticket 01 of three in the ComLinked Demo. Make a member company's claim take three clicks and land on a filled-in ComDash, remove Facebook and the mobile number from sign-in, replace ComDash's six tiles with the five ComDash Figures that each scroll to their report, and add a backup admin prompt on the second visit. Richard Caballero builds his ECCP slide deck from this Demo, so it must be exact and presentable.

Context
Repo: /Users/rafaeliiiprudente/Documents/coding projects/Comlinked.
Read first, in this order:
- CLAUDE.md, AGENTS.md
- CONTEXT.md, especially Claim, ComDash, ComDash Figures, Interest Signal, Interest Level, Match, Match Reason, AI Lead Agent, and the "Showing ComLinked" section
- docs/adr/0010-client-side-product-simulation.md and docs/adr/0011-ai-lead-agent-in-pilot-scope.md
- the whole of docs/specs/2026-12-21-richard-nov22-demo-changes.md
- this ticket file, .scratch/richard-nov22/issues/01-claim-to-comdash-and-five-figures.md, including its happy and sad paths
- docs/design-system/README.md (App Mode)
Why: on the 2026-11-22 call Richard said members drop out unless they are inside in three clicks, that they must land on a populated ComDash with a wow, and that ComDash's numbers must prove value, copying what LinkedIn shows, each with a report behind it.
How the product runs: everything under /app is a browser-held simulation behind the Service Seam src/services/comlinked (ADR 0010). Screens are client components that read state with useSimulation and change it through act. Derived facts are seam functions. Routes are named in src/paths.ts.
What exists today:
- The claim screen is src/components/product/screens/claim.tsx: claimStep 0 (claim) → 1 (check profile, confirm) → sign-in with Google, Facebook, "Email me a sign-in link" (then "Open the sign-in link") and "Use my mobile number" (then a one-time code). finishClaim calls act.claimFinish, which in src/services/comlinked/simulation.ts goes to "matches".
- The marketing sign-in form src/components/auth/sign-in-form.tsx also offers Facebook.
- ComDash's tiles come from the TILES list in simulation.ts (search, recommended, messaged, intro, viewed, saved) through topNumbers(), rendered by src/components/product/comdash/top-numbers.tsx. summary-cards.tsx shows a Messages figure in the Interest Signals card. Visibility by day is in visibility-chart.tsx and visibility-days.tsx.
- The agent screen is src/components/product/screens/agent.tsx; S.team.agentRuns counts runs, and agentBook books a meeting.
- The backup admin role exists (people with roles in simulation.ts and the people page at /app/people), and Kalayaan Foods starts with Marco Dizon as backup; no prompt asks for one.
- The Pilot Preview's Stops are in src/services/comlinked/preview.ts; Stop 2 is the claim, Stop 4 the Day 14 ComDash.
Precondition: you are on main with uncommitted changes to CONTEXT.md, a new docs/adr/0011-ai-lead-agent-in-pilot-scope.md, a new docs/specs/2026-12-21-richard-nov22-demo-changes.md and this .scratch folder. Nothing under src/ or e2e/ may be modified; if it is, stop and tell the user. Create the branch feat/richard-nov22-demo off main and make the first commit "docs: record the Nov 22 demo decisions, ADR 0011 and the spec" with CONTEXT.md, the ADR and the spec only. Leave .scratch uncommitted.

Scope
Modify:
- src/services/comlinked/types.ts, data.ts, simulation.ts, simulation.test.ts; index.ts only to export new seam functions; preview.ts only if a Stop's wording names a removed step
- src/components/product/screens/claim.tsx, src/components/auth/sign-in-form.tsx and any auth test that names Facebook
- src/components/product/comdash/top-numbers.tsx, summary-cards.tsx and its test, and the Overview's composition in src/components/product/screens/comdash.tsx
- src/app/app/product.css for new parts only, with existing tokens
- e2e/pilot-preview.spec.ts, e2e/product-smoke.spec.ts, e2e/demo-helpers.ts, e2e/a11y.spec.ts
Create:
- one report component per Figure kind, or one report component driven by the Figure's key, under src/components/product/comdash/
- the backup admin prompt as its own component under src/components/product/comdash/
Leave untouched:
- the agent's run logic, Shortlist and the Pilot Preview's Stop list (ticket 02)
- connections, company profiles, ComMail and ECCP's view (ticket 03)
- the website, docs/mockup, docs/design-system and CONTEXT.md

Approach
Use test-driven-development: Vitest at the Service Seam first, then Playwright. Use systematic-debugging for failures, verification-before-completion before you report, and requesting-code-review once at the end. Project skills: testing-unit, testing-e2e, nextjs-app-router, shadcn-ui, tailwind-v4, forms-validation, coding-standards. Make the change easy, then make the easy change.
Step 1, the Figures at the seam (prefactor). Replace TILES with the five ComDash Figures: key, label (exact wording above), value, change, and report anchor. The two agent Figures read the agent's runs and bookings. Keep "messaged" and "saved" as Interest Signal kinds feeding Interest Level. Add the tag-match rule for search appearances. Vitest first: labels and order, tag match counts, Interest Level unchanged on the two-weeks-in preset, agent Figures move after a booked run. Commit when green.
Step 2, the reports and scroll. Render the five tiles as links to anchors and the five reports on the Overview. Remove the Messages figure from the Interest Signals card. Focus moves to the report heading; reduced motion jumps. Component test for the five labels; Playwright for click and Enter. Commit when green.
Step 3, the claim. Remove Facebook, the mobile number and the one-time code step from the claim and the marketing sign-in form. On the claim path, choosing Google or the email link finishes the claim. act.claimFinish lands on ComDash's Overview. Day 1 data: three matching Figures small and non-zero, agent Figures 0 with "Start your agent" linking to the agent screen. Vitest: three actions to ComDash for each option; Day 1 and Day 14 values. Commit when green.
Step 4, the backup admin prompt. Kalayaan Foods today starts with Marco Dizon as backup admin; change the start so a newly claimed Company has only its primary admin (Ana Reyes) and the authorized users, and the two-weeks-in preset adds Marco as backup. On ComDash from the second visit (the Day 2 morning or later), when the Company has no backup admin, show a dismissible prompt with three fields (name, job title, work email, validated with zod through the existing form pattern); saving adds that person as backup admin through an act action, with nothing sent, and a toast points to the people page. Vitest for when it shows and for adding the backup; Playwright for save, an invalid email and dismiss. Commit when green.
Step 5, the walk. Extend e2e/pilot-preview.spec.ts at a phone viewport: Stop 2 claim in three clicks → ComDash → click a Figure → its report in view. Add the new screens to the axe checks. Update, do not delete, tests that counted six tiles or used removed sign-in options.
Step 6, close out. Write an Outcome section at the end of this ticket file: what changed, commits, test counts, anything that differs from the spec and why, and choices left for the user.

Acceptance criteria
- Every checkbox in this ticket file is met, and every happy and sad path in it holds.
- Clean: each new component has one job and an honest name; no dead code from the removed sign-in options or tiles; no any, non-null ! or silencing as; "use client" only on interactive leaves.
- Maintainable: the five Figure labels and anchors live once, at the seam, and the tiles, reports and tests read them; routes come from src/paths.ts; reuse DashPanel, Stat and existing report rows before writing new ones.
- Scalable: adding a sixth Figure later changes the seam's list and one report entry, nothing else; split any file you rebuild once it passes about 300 lines.
- Limits: no shared abstraction for a use that doesn't exist now; no refactoring outside Scope.
- Run the coding-standards skill on your diff before review and report its result.

Verification
- pnpm lint && pnpm type:check && pnpm test && pnpm build must pass before each commit.
- Port 3000 is another project: run browser tests with PLAYWRIGHT_PORT=3111 pnpm test:e2e, with --workers=3 after heavy work. A ComLinked dev server is often running on port 3001 and holds .next; leave it alone and run pnpm build in a scratch copy (rsync without .next, node_modules, .git, test-results and .scratch; symlink node_modules).
- The homepage axe check and the website ring test are known flakes: rerun them alone before treating them as real. Never edit source files during a full browser run. If a full run loses tests to timeouts, rerun with --last-failed --workers=1 and report "all passed, not in one run".
- Check the Day 1 claim and a Figure's report by eye at 390 pixels wide.

Guardrails
- Conventional Commits, grouped by step. Run git branch --show-current in the same command as every git commit and stop if it prints main. Check git log before each commit, since other sessions share this checkout.
- Commit when green; never push.
- Nothing is stored or sent; no new dependencies; the Demo stays free, with no prices, tiers or locked content.
- If the spec and the code disagree in a way this prompt doesn't settle, choose the reading closest to the spec, record it in the Outcome, and carry on.
```
