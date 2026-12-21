# 01 — Claim to ComDash in three clicks, and the five ComDash Figures

**What to build:** a member company claims its profile in three clicks (the claim email → confirm the profile → Continue with Google or Email me a sign-in link) and lands on ComDash, already filled in. Facebook and the mobile number are gone from every sign-in. ComDash's top row becomes the five ComDash Figures with plain labels, and clicking one scrolls to its report further down the page. The Messages, Introductions and Profile saves tiles go. On the member's second visit, ComDash asks it to name a backup admin. The new branch also gets the glossary edits, ADR 0011 and the spec committed.

**Spec:** `docs/specs/2026-12-21-richard-nov22-demo-changes.md`. Read these sections:

- Solution, points 2 and 3
- User stories 7–27
- Implementation Decisions: "Claim and sign-in" and "ComDash Figures"
- Testing Decisions: the claim, Day 1, Figures and Pilot Preview walk bullets

**Blocked by:** None — can start immediately. First of three sessions, run in order on one branch.

**Status:** done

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
- [ ] `CONTEXT.md`, ADR 0011 and the spec are on main already (commit b202623, PR #10); nothing to commit for them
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
Precondition: CONTEXT.md, docs/adr/0011-ai-lead-agent-in-pilot-scope.md and docs/specs/2026-12-21-richard-nov22-demo-changes.md are already on main (commit b202623, merged in PR #10), so there is no docs commit to make. Work on the run's branch. Nothing under src/ or e2e/ may be modified before you start; if it is, stop and tell the user.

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

## Outcome

Built 2026-12-21, uncommitted (the run's engine commits).

**What changed**

- Seam (`src/services/comlinked`): `comDashFigures()` and `figureRows(key)` replace `topNumbers()`/`TILES`; the five labels, anchors (`figure-views`, `figure-search`, `figure-recommended`, `figure-agent-matches`, `figure-agent-appointments`), report headings and empty lines live once in `FIGURES`. `searchAppearance(words)` says what a search matched: the name, a word shared with one of the Company's tags, or its description. The search Figure counts every recorded search Interest Signal, as the timeline, notifications, Visibility by day and Interest Level do, and its report adds "which matches your tag …" where a search matched something. The agent Figures read a new `agentHistory` of runs (each `AgentRun` now carries its `day`). `CLAIM_SIGN_IN` lists the two sign-in options; `claimOpen` opens the profile check; `claimFinish` lands on `dash`; `claimSub` and its state are gone. `backupAdminSchema`, `backupPromptShown()`, `act.addBackupAdmin` and `act.dismissBackupPrompt` add the backup admin prompt. A new Company starts with Ana, Liza and Paolo; the two-weeks-in preset adds Marco Dizon (`KALAYAAN_BACKUP`).
- The agent Matches report shows each candidate's seven-category Match Score out of 100, as the agent's own report totals it: the chosen company's final score (`agentFinal`), and for the others their desk score plus any qualification they had (`matchScoreOf`). A seam test (review fix 01-r2-F13) pins the two-weeks-in report row by row: Pacific Pack booked at 84, Tala talked with at 79 (73 plus 6), and the two unclaimed profiles not engaged at 59 and 50, so a wrong score or "where it ended" now fails.
- Screens: `FigureTiles` (top-numbers.tsx), `FigureReports`, `RecommendedCompanies` and `BackupAdminPrompt` on the Overview; the Figures moved off the Interest Signals tab, whose Focus panel is now Interested companies (it was the Messages tile); the Messages figure left the Interest Signals card; the Profile card shows the description. Facebook, the mobile number and the one-time code are gone from the claim and from the marketing sign-in form.
- Tests: Vitest 430 passed (5 skipped: the RLS integration file, as before); Playwright 563 passed, all passed but not in one run (after review fixes: one expectation that still read the old search count was corrected and the account-menu keyboard test, a timing flake, passed alone). `pnpm build` passed in a scratch copy.

**Differs from the spec, and why**

- (Reverted in review.) The search Figure first counted only searches whose words matched the profile, which dropped seeded searches such as "polvoron" that the timeline and Visibility by day still count. It now counts every recorded search: Day 14 reads 3, "1 more than before".
- To make Day 14's recommendations larger than Day 1's, the two-weeks-in preset gained two recommendation signals (Maple Bay on Day 9, Pacific Pack on Day 11), chosen so no Interest Level changes. It also holds one agent run from Day 11 that booked a meeting, with no ComMail handoff thread.
- The profile check's checkbox is still needed before "Confirm and claim", so the claim is three actions but four taps.
- The day-one Matches still arrive one after another the first time Matches opens after the claim.

**Coding-standards result** (coding-standards skill, diff-first, run after the review fixes)

- [tooling] `pnpm lint`, `pnpm type:check`, `pnpm test` and `pnpm build` are green; Playwright and axe pass (see Tests).
- Architecture [review]: the Figures, their labels, anchors and rows are derived at the Service Seam (`comDashFigures`, `figureRows`); screens read them through `useSimulation`. Nothing reads env, a database or a route by hand; links come from `src/paths.ts`.
- Auth, data and web security [review]: not touched. No Server Action, auth check, header or cookie changed; the sign-in form only lost options.
- TypeScript [review]: no `any`, non-null `!` or silencing `as` in the added lines. The one silencing `as` (top-numbers.test.tsx) became a guard. `FigureKey` is derived from `FIGURES` (`as const`), as `ProfileStep` is.
- React [review]: `"use client"` sits on the leaves that read the browser-held simulation (ADR 0010): the tiles, reports, recommended companies and the backup admin prompt.
- UI and accessibility [review]: existing tokens only; one Focus panel per screen holds again (Interested companies on Interest Signals); `.cd-link` is 44px tall on phones, so "Open Matches" and "Start your agent" are full tap targets; focus moves to a report's heading and reduced motion jumps.
- Clean: met. Each new component has one job; no dead code from the removed sign-in options or tiles; the misplaced doc comment on `removePerson` is back on it.
- Maintainable: met after review fix 01-r2-F9. The five labels, anchors, report headings and empty lines live once in `FIGURES`; tiles and reports read them through `comDashFigures()`. One seam test in `simulation.test.ts` pins the wording; `top-numbers.test.tsx`, `summary-cards.test.tsx`, `e2e/pilot-preview.spec.ts` and `e2e/product-smoke.spec.ts` read the Figures from `comDashFigures()` (the e2e specs through `comDashFigure(key)` in `e2e/demo-helpers.ts`), and the "Start your agent" link is checked against `paths.product.agent`. (The first pass reported this as met while the tests still copied the wording by hand.)
- Scalable: met. A sixth Figure is one `FIGURES` entry and one `FIGURE_ROWS` entry; the key type follows, and the laptop row sizes itself to the number of tiles.
- Size: every new component is under 100 lines. `simulation.ts` was already over 5,000 lines and was extended, not rebuilt, so it was not split; the Figures section (about 200 lines) is the natural piece to move into its own seam module later.
- Docs [review]: `docs/design-system/README.md` still names "The Messages tile" as the Interest Signals Focus panel. The ticket leaves that file untouched, so it needs a human edit.

**Choices left for the user**

- The Interest Signals tab's Focus panel: Interested companies was chosen, as the panel that holds the companies to act on; `docs/design-system/README.md` needs its table row updated to match.
- The agent Matches report scores candidates the agent never engaged as desk score plus 0 for qualification, out of 100; ticket 02's Shortlist may want its own reading.
- The 44px phone height applies to every `.cd-link`, so the Overview's existing summary card links grew too.

- Whether the authorization checkbox should fold into the Confirm button to make it a true three taps.
- The report headings ("Who viewed your profile", "Who found you in search", "Who you were recommended to") and "Recommended companies".
- "Start your agent" links to the agent screen, which the Pilot Preview hides until ticket 02 shows the agent on every Stop.

## Comments

**Run if-richard-nov22-20261221092601 stopped with three verified findings open; fixed by hand in the main session and committed (2026-12-21).**

- The agent Matches report now follows how far a run got: "hasn't replied yet", "still talking", "Waiting on you to confirm the meeting", "You declined the meeting", Nurture, Drop or "Appointment booked". The Match Score stays the desk score until the final score is given. New test: in progress and declined (simulation.test.ts). The Nurture and Drop wordings have no test of their own.
- The claim's Sign in screen is now checked before leaving it: only Google and the emailed link, no textbox, Facebook, mobile or one-time code (`expectClaimSignInOnly` in e2e/pilot-preview.spec.ts).
- The new e2e lines take their routes from src/paths.ts.
