import { readdirSync } from "node:fs";
import path from "node:path";

import AxeBuilder from "@axe-core/playwright";
import { expect as defaultExpect, test, type Page } from "@playwright/test";

import { paths } from "../src/paths";
import { fromGuide, goToComDashTab, goToSection } from "./demo-helpers";

// The rules every Demo screen holds to (docs/specs/2026-11-18-demo-premium-pass.md): text sizes
// on the one scale, no capitals, at most one Focus panel, at most one solid button outside the
// Story Bar, and no sideways scroll. They are checked on each screen in SCREENS at laptop and
// phone width, so a screen joins the checks by joining the list. Every address that src/paths.ts
// names under /app, and every page file under src/app/app, must have a screen in the list, so a
// new screen cannot be left out.

test.use({ contextOptions: { reducedMotion: "reduce" } });

// Reaching a screen takes several steps on a server that builds each address on first use, so
// these checks wait longer than usual for a screen before giving up on it.
const expect = defaultExpect.configure({ timeout: 15_000 });

/** The scale's font sizes, in pixels. */
const SCALE = [12, 13, 14, 16, 18, 22, 28, 36, 44];
/** The scale's weights: the sans face at 400 and 600, and the serif at 500. */
const WEIGHTS = [400, 500, 600];
const LAPTOP = { width: 1280, height: 900 };
const PHONE = { width: 390, height: 844 };
const NARROW_PHONE = { width: 360, height: 800 };
const WIDE_LAPTOP = { width: 1440, height: 900 };
/** The Presenter Guide's sheet, which sits outside the Demo's screen. */
const PRESENTER_GUIDE = ".cl-guide";
const BLOCKING_IMPACTS = new Set(["serious", "critical"]);

/** A Demo screen under the rules: what to call it, the address it answers to, and how to reach
 * it. `landsOn` is set where that address only sends the viewer on to another. The rules read the
 * screen itself unless `within` names another part of the page. */
interface Screen {
  name: string;
  at: string;
  landsOn?: string;
  open: (page: Page) => Promise<void>;
  within?: string;
}

/** Opens an address that prepares its own state, and waits for its main heading. */
async function openAt(page: Page, address: string, heading: string) {
  await page.goto(address);
  await expect(page.locator("main h1")).toHaveText(heading);
}

/** Stop 4: Kalayaan Foods two weeks in, with possible future pricing off. */
const stopFour = (page: Page) => openAt(page, "/app/dash?stop=4", "Kalayaan Foods Inc.");

/** The full Demo two weeks in, which opens ComDash with the after-MVP previews showing and
 * pricing off. With `pricing`, it switches pricing on, which opens the Free member view. */
async function fullDemoTwoWeeksIn(page: Page, { pricing = false } = {}) {
  await page.goto("/app/claim");
  await fromGuide(page, "Two weeks in");
  await expect(page.getByRole("heading", { name: "AI Lead Agent" })).toBeVisible();
  if (!pricing) return;
  await page.getByRole("button", { name: "Demo guide" }).click();
  await page.getByRole("dialog").getByRole("button", { name: "Possible future pricing" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("group", { name: "View as" })).toBeVisible();
}

/** One of the later screens two weeks in, opened from the Presenter Guide. */
async function laterScreen(page: Page, button: string, heading: string) {
  await fullDemoTwoWeeksIn(page);
  await fromGuide(page, button);
  await expect(page.locator("main h1")).toHaveText(heading);
}

/** Search two weeks in, with `query` typed into its field. */
async function searchFor(page: Page, query: string) {
  await fullDemoTwoWeeksIn(page);
  await press(page, "Search");
  await expect(page.locator("main h1")).toHaveText("Search");
  await page.getByLabel("Industry, product or need").fill(query);
}

/** One tab of the Team Dashboard two weeks in, with a heading only that tab shows. */
async function teamTab(page: Page, name: string, shows: string) {
  await laterScreen(page, "ComLinked team dashboard", "Team dashboard");
  await page.getByRole("tab", { name, exact: true }).click();
  await expect(page.getByRole("heading", { name: shows, exact: true })).toBeVisible();
}

/** The approvals in the AI Lead Agent's run, each of which waits for a person. */
const AGENT_APPROVALS = 2;
const waitingAtGate = (page: Page) => page.getByText("Waiting for your approval", { exact: true });

/** The AI Lead Agent's run, played as far as its first approval. */
async function agentRunToFirstGate(page: Page) {
  await laterScreen(page, "AI Lead Agent preview", "AI Lead Agent");
  await press(page, "Start the agent");
  await press(page, "Play to the next approval");
  await expect(waitingAtGate(page)).toBeVisible();
}

/** The AI Lead Agent's run, played to its booked appointment, approving each approval on the way
 * and meeting all of the top companies. */
async function agentRunToEnd(page: Page) {
  await agentRunToFirstGate(page);
  for (let gate = 1; gate <= AGENT_APPROVALS; gate++) {
    await press(page, "Approve");
    await expect(waitingAtGate(page)).toBeHidden();
    await press(page, "Play to the next approval");
  }
  await expect(page.getByText("Talks finished: your choice", { exact: true })).toBeVisible();
  await page.getByRole("group", { name: "How many to meet" }).getByRole("button").first().click();
  await page.getByRole("button", { name: /^Book \d+ appointments$/ }).click();
  await expect(page.getByText("Run complete", { exact: true })).toBeVisible();
}

/** Stop 2's claim, as far as the step headed `heading`: the message opens the profile check, and
 * signing in lands on ComDash, one click from the day-one Matches. */
async function claimAsFarAs(page: Page, heading: string) {
  await openAt(page, "/app/claim?stop=2", "Your company profile on ComLinked is ready");
  const steps: [string, () => Promise<void>][] = [
    ["Check your company profile", () => press(page, "Claim your profile")],
    [
      "Sign in",
      async () => {
        await page.getByRole("checkbox").check();
        await press(page, "Confirm and claim");
      },
    ],
    ["Kalayaan Foods Inc.", () => press(page, "Continue with Google")],
    [
      "Meet your 3 matches today",
      () => page.getByRole("link", { name: "Open Matches", exact: true }).click(),
    ],
  ];
  for (const [title, go] of steps) {
    await go();
    await expect(page.locator("main h1")).toHaveText(title);
    if (title === heading) return;
  }
  throw new Error(`The claim has no step headed "${heading}".`);
}

const press = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();

/** Chooses an item from the account menu on the company mark: a menu item in the laptop's
 * dropdown, a button in the phone's sheet. */
async function fromAccountMenu(page: Page, name: string) {
  await press(page, "Open the account menu");
  await page
    .getByRole("menuitem", { name, exact: true })
    .or(
      page.getByRole("dialog", { name: "Account menu" }).getByRole("button", { name, exact: true }),
    )
    .click();
}

const SCREENS: Screen[] = [
  {
    name: "the Opening",
    at: paths.preview.opening,
    open: (page) => openAt(page, "/app/preview", "A preview for ECCP"),
  },
  {
    name: "the chamber screen on Day 0, in the Community Manager's Seat",
    at: paths.product.chamber,
    open: (page) => openAt(page, "/app/chamber?stop=1", "Day 0 of the pilot"),
  },
  {
    name: "ComDash Overview",
    at: paths.dashTabs.overview,
    open: (page) => openAt(page, "/app/dash?stop=4", "Kalayaan Foods Inc."),
  },
  {
    name: "the chamber screen, in the Chamber Contact's Seat",
    at: paths.product.chamber,
    open: (page) =>
      openAt(page, paths.preview.stop(paths.product.chamber, 6), "Day 14 of the pilot"),
  },
  {
    name: "the chamber screen on Day 14, in the Community Manager's Seat",
    at: paths.product.chamber,
    open: async (page) => {
      await openAt(page, paths.preview.stop(paths.product.chamber, 6), "Day 14 of the pilot");
      await page.getByRole("button", { name: "See the community manager’s side" }).click();
      await expect(page.getByRole("button", { name: "Back to ECCP’s view" })).toBeVisible();
    },
  },
  {
    name: "the ask",
    at: paths.preview.ask,
    open: (page) =>
      openAt(page, paths.preview.stop(paths.preview.ask, 7), "What a pilot asks of ECCP"),
  },
  {
    name: "Stop 2's message from ECCP",
    at: paths.product.claim,
    open: (page) => openAt(page, "/app/claim?stop=2", "Your company profile on ComLinked is ready"),
  },
  {
    name: "the claim's profile check",
    at: paths.product.claim,
    open: (page) => claimAsFarAs(page, "Check your company profile"),
  },
  {
    name: "the claim's sign-in",
    at: paths.product.claim,
    open: (page) => claimAsFarAs(page, "Sign in"),
  },
  {
    name: "the day-one Matches",
    at: paths.product.matches,
    open: (page) => claimAsFarAs(page, "Meet your 3 matches today"),
  },
  {
    name: "the Morning Digest",
    at: paths.product.digest,
    open: (page) => openAt(page, "/app/digest?stop=3", "Morning digest"),
  },
  {
    name: "Interest Signals, with possible future pricing off",
    at: paths.dashTabs.signals,
    open: async (page) => {
      await stopFour(page);
      await goToComDashTab(page, "Interest Signals", "13 interested companies");
    },
  },
  {
    name: "Interest Signals with a Company's timeline open",
    at: paths.dashTabs.signals,
    open: async (page) => {
      await stopFour(page);
      await goToComDashTab(page, "Interest Signals", "13 interested companies");
      await page.getByRole("button", { name: /^Hapag Kitchen Group/ }).click();
      await expect(page.getByRole("dialog", { name: "Hapag Kitchen Group" })).toBeVisible();
    },
  },
  {
    name: "Interest Signals on the Free member view",
    at: paths.dashTabs.signals,
    open: async (page) => {
      await fullDemoTwoWeeksIn(page, { pricing: true });
      await goToComDashTab(page, "Interest Signals", "13 interested companies");
      await expect(page.getByRole("button", { name: "See who", exact: true })).toHaveCount(6);
    },
  },
  {
    name: "Interest Signals on the Growth view",
    at: paths.dashTabs.signals,
    open: async (page) => {
      await fullDemoTwoWeeksIn(page, { pricing: true });
      await press(page, "Growth");
      await expect(
        page.getByRole("columnheader", { name: "Intent score and level" }),
      ).toBeVisible();
    },
  },
  {
    name: "the Connections tab",
    at: paths.dashTabs.connections,
    open: async (page) => {
      await stopFour(page);
      await goToComDashTab(page, "Connections", "Manage connections");
    },
  },
  {
    name: "the Profile tab",
    at: paths.dashTabs.profile,
    open: async (page) => {
      await stopFour(page);
      await goToComDashTab(page, "Profile", "Profile strength");
    },
  },
  {
    name: "Leads",
    at: paths.product.leads,
    open: async (page) => {
      await stopFour(page);
      await goToSection(page, "Leads", "Today’s leads");
    },
  },
  {
    name: "another Company's profile",
    at: paths.product.leads,
    open: async (page) => {
      await stopFour(page);
      await goToSection(page, "Leads", "Today’s leads");
      const lead = page
        .getByRole("article")
        .filter({ has: page.getByRole("button", { name: "Skip" }) });
      await lead.getByRole("button").first().click();
      await expect(page.getByRole("button", { name: "Back", exact: true })).toBeVisible();
    },
  },
  {
    name: "ComMail",
    at: paths.product.mail,
    open: async (page) => {
      await stopFour(page);
      await goToSection(page, "ComMail", "ComMail");
    },
  },
  {
    name: "a conversation in ComMail",
    at: paths.product.mail,
    open: async (page) => {
      await stopFour(page);
      await goToSection(page, "ComMail", "ComMail");
      await page
        .getByRole("button", { name: /^Nordhavn Freight Forwarders/ })
        .first()
        .click();
      await expect(page.getByLabel("Your message")).toBeVisible();
    },
  },
  {
    name: "Asks",
    at: paths.product.asks,
    open: async (page) => {
      await stopFour(page);
      await goToSection(page, "Asks", "Asks");
    },
  },
  {
    name: "Wins",
    at: paths.product.wins,
    open: async (page) => {
      await stopFour(page);
      await goToSection(page, "Wins", "Wins");
    },
  },
  {
    name: "the Demo's own address, which opens the claim",
    at: paths.product.root,
    landsOn: paths.product.claim,
    open: (page) => openAt(page, paths.product.root, "Your company is already here"),
  },
  {
    name: "the Member List before its profiles are built",
    at: paths.product.chamber,
    open: async (page) => {
      await openAt(page, paths.preview.stop(paths.product.chamber, 1), "Day 0 of the pilot");
      await press(page, "Run the import again");
      await expect(page.getByText("members-sample.csv: 1,000 companies found")).toBeVisible();
    },
  },
  {
    name: "ComDash Overview for a Company that has just claimed",
    at: paths.dashTabs.overview,
    open: async (page) => {
      await claimAsFarAs(page, "Kalayaan Foods Inc.");
      await expect(page.getByRole("heading", { name: "Next action" })).toBeVisible();
    },
  },
  {
    name: "ComDash Overview on the Day 2 morning, asking for a backup admin",
    at: paths.dashTabs.overview,
    open: async (page) => {
      await openAt(page, paths.preview.stop(paths.product.digest, 3), "Morning digest");
      await page
        .getByRole("navigation")
        .getByRole("button", { name: "ComDash", exact: true })
        .press("Enter"); // The dev server's badge covers the phone's first tab.
      await expect(page.getByRole("heading", { name: "Name a backup admin" })).toBeVisible();
    },
  },
  {
    name: "ComDash Overview with the later items showing",
    at: paths.dashTabs.overview,
    open: async (page) => {
      await fullDemoTwoWeeksIn(page, { pricing: true });
      await expect(page.getByRole("heading", { name: "AI Lead Agent" })).toBeVisible();
    },
  },
  {
    name: "ComDash's AI Lead Agent tab",
    at: paths.dashTabs.agent,
    open: async (page) => {
      await fullDemoTwoWeeksIn(page);
      await goToComDashTab(page, "AI Lead Agent", "What should your agent find?");
    },
  },
  {
    name: "Your company",
    at: paths.product.company,
    open: async (page) => {
      await stopFour(page);
      await fromAccountMenu(page, "View company profile");
      await expect(page.getByRole("heading", { name: "Profile strength" })).toBeVisible();
    },
  },
  {
    name: "Admins and authorized users",
    at: paths.product.people,
    open: async (page) => {
      await fullDemoTwoWeeksIn(page);
      await fromAccountMenu(page, "Admins and authorized users");
      await expect(
        page.getByRole("heading", { name: "Admins and authorized users", level: 1 }),
      ).toBeVisible();
    },
  },
  {
    name: "Privacy and contact details",
    at: paths.product.privacy,
    open: async (page) => {
      await fullDemoTwoWeeksIn(page);
      await fromAccountMenu(page, "Privacy and contact details");
      await expect(
        page.getByRole("heading", { name: "Privacy and contact details", level: 1 }),
      ).toBeVisible();
    },
  },
  {
    name: "Search before anything is typed",
    at: paths.product.search,
    open: async (page) => {
      await searchFor(page, "");
      await expect(page.getByText("Type what your company needs.")).toBeVisible();
    },
  },
  {
    name: "Search with results",
    at: paths.product.search,
    open: async (page) => {
      await searchFor(page, "food");
      await expect(page.getByText("Your company", { exact: true })).toBeVisible();
    },
  },
  {
    name: "Search with no results",
    at: paths.product.search,
    open: async (page) => {
      await searchFor(page, "zzzz");
      await expect(page.getByText(/^No companies match that search\./)).toBeVisible();
    },
  },
  {
    name: "Notifications, with a Connection Request waiting",
    at: paths.product.notifications,
    open: async (page) => {
      await fullDemoTwoWeeksIn(page);
      await page.getByRole("button", { name: /^Notifications/ }).click();
      await expect(page.getByRole("heading", { name: "Connection Requests" })).toBeVisible();
    },
  },
  {
    name: "Notifications on the first day",
    at: paths.product.notifications,
    open: (page) => openAt(page, paths.product.notifications, "Notifications"),
  },
  {
    name: "Engine",
    at: paths.product.engine,
    open: (page) => laterScreen(page, "Engine", "Engine"),
  },
  {
    name: "the AI Lead Agent preview, on its Mandate form",
    at: paths.product.agent,
    open: (page) => laterScreen(page, "AI Lead Agent preview", "AI Lead Agent"),
  },
  {
    name: "the AI Lead Agent preview, waiting at a gate",
    at: paths.product.agent,
    open: agentRunToFirstGate,
  },
  {
    name: "the AI Lead Agent preview, with its run complete",
    at: paths.product.agent,
    open: agentRunToEnd,
  },
  {
    name: "After the MVP",
    at: paths.product["whats-next"],
    open: (page) => laterScreen(page, "What’s next", "After the MVP"),
  },
  {
    name: "the Team Dashboard's Pilot health tab",
    at: paths.product.team,
    open: (page) => teamTab(page, "Pilot health", "Weekly active companies"),
  },
  {
    name: "the Team Dashboard's Companies needing help tab",
    at: paths.product.team,
    open: (page) => teamTab(page, "Companies needing help", "Companies waiting on someone"),
  },
  {
    name: "the Team Dashboard's Network safety tab",
    at: paths.product.team,
    open: (page) => teamTab(page, "Network safety", "Unusual points"),
  },
  {
    name: "the Team Dashboard's AI and agent tab",
    at: paths.product.team,
    open: (page) => teamTab(page, "AI and agent", "AI Assistant"),
  },
  {
    name: "the Team Dashboard on the first day",
    at: paths.product.team,
    open: async (page) => {
      await openAt(page, paths.product.team, "Team dashboard");
      await expect(page.getByText("The trend starts after the first simulated day.")).toBeVisible();
    },
  },
  {
    name: "the Presenter Guide",
    at: paths.dashTabs.overview,
    within: PRESENTER_GUIDE,
    open: async (page) => {
      await fullDemoTwoWeeksIn(page);
      await page.getByRole("button", { name: "Demo guide" }).click();
      await expect(page.getByRole("dialog", { name: "Presenter guide" })).toBeVisible();
    },
  },
];

const isAddress = (value: unknown): value is string =>
  typeof value === "string" && value.startsWith(paths.product.root);

/** The address of each page file under a folder of the app. A folder in square brackets catches
 * addresses that name no screen, so it adds none of its own. */
function pageFileAddresses(folder: string, address: string): string[] {
  return readdirSync(folder, { withFileTypes: true }).flatMap((entry) => {
    if (entry.isDirectory()) {
      if (entry.name.startsWith("[")) return [];
      return pageFileAddresses(path.join(folder, entry.name), `${address}/${entry.name}`);
    }
    return entry.name === "page.tsx" ? [address] : [];
  });
}

/** Every address under /app: those src/paths.ts names (the screens, ComDash's tabs and the Pilot
 * Preview's own two screens) and those that have a page file. A screen added either way joins
 * this list by itself. */
const ADDRESSES = [
  ...[paths.product, paths.dashTabs, paths.preview].flatMap((group) =>
    Object.values(group).filter(isAddress),
  ),
  ...pageFileAddresses(path.resolve("src/app/app"), paths.product.root),
];

/** The addresses that no screen in the rule checks answers to. */
function addressesWithoutRuleChecks(addresses: string[]) {
  const checked = new Set(SCREENS.map((screen) => screen.at));
  return [...new Set(addresses)].filter((address) => !checked.has(address));
}

/** Opens a screen and checks that it is showing at the address the list gives it, so no screen can
 * stand in the list under an address it is not at. */
async function openScreen(page: Page, screen: Screen) {
  await screen.open(page);
  await expect(page).toHaveURL(new RegExp(`${screen.landsOn ?? screen.at}(\\?.*)?$`));
}

/** What the page shows, read from the browser: each visible piece of text with its size and
 * whether it is set in capitals, and the solid buttons anywhere outside the Story Bar. */
async function readScreen(page: Page, within: string) {
  return page.evaluate((selector) => {
    const root = document.querySelector(selector);
    if (!root) throw new Error(`Nothing on the page matches ${selector}.`);
    /** Whether an element is on screen for a sighted viewer: laid out, not clipped away for
     * screen readers only, and not hidden by an ancestor. */
    const shown = (el: Element) => {
      if (!el.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true })) return false;
      for (let node: Element | null = el; node && node !== root; node = node.parentElement) {
        const box = node.getBoundingClientRect();
        if (box.width <= 1 && box.height <= 1) return false;
      }
      return true;
    };
    const text: { words: string; size: number; weight: number; capitals: boolean }[] = [];
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const words = node.textContent?.trim() ?? "";
      const el = node.parentElement;
      if (!words || !el || !shown(el)) continue;
      const style = getComputedStyle(el);
      text.push({
        words: words.slice(0, 40),
        size: parseFloat(style.fontSize),
        weight: Number(style.fontWeight),
        capitals: style.textTransform === "uppercase",
      });
    }
    // The solid colour is read from the Demo's own token, so the check follows the design.
    const probe = document.createElement("i");
    probe.style.background = "var(--color-accent-strong)";
    root.append(probe);
    const solid = getComputedStyle(probe).backgroundColor;
    probe.remove();
    const solidButtons = [...root.querySelectorAll("button, a")]
      .filter((el) => !el.closest("[aria-label='Pilot Preview']"))
      .filter((el) => shown(el) && getComputedStyle(el).backgroundColor === solid)
      .map((el) => el.textContent?.trim() ?? "");
    return { text, solidButtons };
  }, within);
}

async function expectRules(page: Page, within: string) {
  const { text, solidButtons } = await readScreen(page, within);
  expect(text.length).toBeGreaterThan(0);
  const offScale = text.filter((t) => !SCALE.includes(t.size));
  expect(offScale, "text sizes off the scale").toEqual([]);
  const heavy = text.filter((t) => !WEIGHTS.includes(t.weight));
  expect(heavy, "text in a weight the scale does not use").toEqual([]);
  const capitals = text.filter((t) => t.capitals);
  expect(capitals, "text set in capitals").toEqual([]);
  expect(await page.locator("[data-focus-panel]").count(), "Focus panels").toBeLessThanOrEqual(1);
  expect(solidButtons.length, `solid buttons: ${solidButtons.join(", ")}`).toBeLessThanOrEqual(1);
}

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBe(0);
}

async function expectAccessible(page: Page, within: string) {
  const { violations } = await new AxeBuilder({ page }).include(within).analyze();
  const blocking = violations
    .filter((v) => BLOCKING_IMPACTS.has(v.impact ?? ""))
    .map((v) => ({ id: v.id, nodes: v.nodes.length }));
  expect(blocking, JSON.stringify(blocking)).toEqual([]);
}

test.describe("the list of screens under the Demo's rules", () => {
  test("has a screen for every address under /app", () => {
    const missing = addressesWithoutRuleChecks(ADDRESSES);
    expect(missing, `no rule check opens ${missing.join(", ")}`).toEqual([]);
  });

  test("names a screen that is added under /app and left off the list", () => {
    expect(addressesWithoutRuleChecks([...ADDRESSES, "/app/a-new-screen"])).toEqual([
      "/app/a-new-screen",
    ]);
  });
});

for (const screen of SCREENS) {
  const within = screen.within ?? ".cl-product";
  test.describe(`the Demo's rules on ${screen.name}`, () => {
    test("hold on a laptop", async ({ page }) => {
      await page.setViewportSize(LAPTOP);
      await openScreen(page, screen);
      await expectRules(page, within);
      await expectNoSidewaysScroll(page);
      await expectAccessible(page, within);
    });

    test("hold on a phone", async ({ page }) => {
      await page.setViewportSize(PHONE);
      await openScreen(page, screen);
      await expectRules(page, within);
      await expectNoSidewaysScroll(page);
      await expectAccessible(page, within);
    });

    test("leave nothing to scroll sideways on a narrow phone or a wide laptop", async ({
      page,
    }) => {
      for (const size of [NARROW_PHONE, WIDE_LAPTOP]) {
        await page.setViewportSize(size);
        await openScreen(page, screen);
        await expectNoSidewaysScroll(page);
      }
    });
  });
}
