// Types for the ComLinked product simulation. See docs/adr/0010.

import type { FigureKey } from "@/services/comlinked/simulation";

export interface Company {
  id: string;
  name: string;
  ini: string;
  ind: string;
  city: string;
  cat: string;
  why: string;
  offer: string[];
  seek: string[];
  gives: string[];
  wants: string[];
  rival: boolean;
  pts: number;
  /** Invented, on a reserved example domain. Empty for a company invited by name. */
  website: string;
  /** The day the Company claims its Pre-built Profile, or null when it never does. Ask
   * hasClaimed() or claimDayOf() instead of reading this: they also know about a claim made
   * during the session. */
  claimDay: number | null;
  silent?: boolean;
  joinedDay?: number;
  /** Set only for Companies outside the user's chamber, shown on the Pro view. */
  chamber?: string;
  /** Where the Company's logo is served from, once it has one. Without it, its initials show. */
  logo?: string;
}

/** What one Company may see of another. The description, offers and needs wait for the Claim. */
export type PublicView = Pick<
  Company,
  "id" | "name" | "ini" | "ind" | "city" | "website" | "logo"
> &
  ({ claimed: true; description: string; offer: string[]; seek: string[] } | { claimed: false });

/** A profile as Kalayaan Foods sees it: what anyone sees, plus, once the two are connected, the
 * products and services it offers and seeks. Whom to contact comes from the People seam. */
export type ProfileView =
  | Extract<PublicView, { claimed: false }>
  | (Omit<Extract<PublicView, { claimed: true }>, "offer" | "seek"> & {
      products: Pick<Company, "offer" | "seek"> | null;
    });

/** One Activity Score rule's share of a company's monthly points. */
export interface PointsPart {
  key: RuleKey;
  label: string;
  count: number;
  pts: number;
}

/** How a Company uses ComLinked once it has claimed: fixed data held with the Company, so its
 * status in the Activity View never depends on another Company's dealings. */
export interface ActivityRecord {
  /** Whether it had a Lead on the day it claimed. Without one it needs an Intro. */
  firstDayLead: boolean;
  /** The days between the days it acts, counted from its claim day, or null when it acts only on
   * that day. */
  actsEvery: number | null;
}

/** A Company in the chamber's network, with its activity record. */
export interface Member extends Company {
  activity: ActivityRecord;
}

/** One example Company as its data file holds it. The network adds the rest in data.ts. */
export type MemberRow = Omit<Member, "website" | "rival">;

/** A member's one status in the Activity View, in the order the filters list them. */
export type MemberStatus = "Active" | "Quiet" | "Needs an intro" | "Not yet claimed";

/** One member on the Activity View: its name and status, and whether a message is waiting for it
 * to claim. Nothing else about the member, and never who is waiting. */
export interface ActivityRow {
  id: string;
  name: string;
  ini: string;
  status: MemberStatus;
  waiting: boolean;
}

/** One of the Activity View's figures. `of` is the whole it counts out of, where it has one. */
export interface ActivityTile {
  key: "claimed" | "active" | "needIntro" | "connections" | "agent";
  label: string;
  value: number;
  of: number | null;
}

/** How many of the chamber's members had a status on a day. */
export interface StatusCount {
  status: MemberStatus;
  count: number;
}

/** What the chamber's Activity View shows on a day: its figures, how many members the chamber has
 * (the Chamber Size) and how many of them are named examples, the chamber-wide count for each
 * status, and the Example Companies in the order the list shows them. */
export interface ActivityViewData {
  day: number;
  tiles: ActivityTile[];
  memberCount: number;
  exampleCount: number;
  counts: StatusCount[];
  rows: ActivityRow[];
}

/** What the status filter can choose: every member, or the members of one status. */
export type StatusChoice = "All" | MemberStatus;

/** The members of one status as the Activity View lists them: how many of the chamber's members
 * the status holds, how many of those are Example Companies, the examples listed, and how many
 * more examples there are to show. */
export interface MemberGroup {
  status: MemberStatus;
  count: number;
  examples: number;
  members: ActivityRow[];
  more: number;
}

/** The member import's progress: profiles built out of the Chamber Size, and how many rows of the
 * Member List's named examples are built. */
export interface ImportProgress {
  built: number;
  of: number;
  rows: number;
}

/** A member the Community Manager can introduce: one that has claimed. */
export type IntroChoice = Pick<ActivityRow, "id" | "name">;

/** The members an Intro can name, those needing one apart from the rest. */
export interface IntroChoices {
  needIntro: IntroChoice[];
  others: IntroChoice[];
}

/** An Intro between two Companies, on the day it was made. */
export interface Intro {
  a: string;
  b: string;
  day: number;
}

/** The message a member receives from its chamber, inviting it to claim its profile. The chamber
 * approves the real wording. */
export interface ClaimMessageContent {
  from: string;
  to: string;
  subject: string;
  greeting: string;
  /** What the chamber is piloting, then what has been drafted for this Company. */
  paragraphs: string[];
  /** What the member is told under the button that opens the Claim. */
  assurance: string;
  /** The line under the message saying whose wording it is. */
  note: string;
}

/** How a visitor reaches the person who presented the Pilot Preview. */
export interface PresenterContact {
  firstName: string;
  address: string;
  /** Opens a new message to the address, with the subject filled in. */
  mailto: string;
}

/** One row of a Member List: a Company's name and website, with the id the simulation knows it
 * by. A Member List holds no contact details. */
export type MemberListEntry = Pick<Company, "id" | "name" | "website">;

export interface MyCompany {
  name: string;
  ini: string;
  ind: string;
  city: string;
  category: string;
  gives: string[];
  wants: string[];
  about: string;
  offer: string[];
  seek: string[];
  products: string;
  projects: string[];
  photo: boolean;
  /** Where the Company's logo is served from, once it has added one. */
  logo?: string;
  /** Who acts for the Company. Ask primaryAdmin(), backupAdmin() or signedIn() for one of them. */
  people: Person[];
  lastUpdate: number;
  chamber: string;
  /** Invented, on a reserved example domain. */
  website: string;
}

/** A person's role in their Company: one of its two admins, or an Authorized User with an area. */
export type PersonRole = "primary" | "backup" | "sales" | "procurement";

/** Someone who acts for a Company. Every name, email and phone is invented. */
export interface Person {
  id: string;
  name: string;
  title: string;
  role: PersonRole;
  /** Whether connected Companies see an alias ("Ana R.") instead of the full name. */
  alias: boolean;
  /** Whether connected Companies see the job title. */
  showTitle: boolean;
  /** On the Company's reserved example domain. */
  email: string;
  /** Visibly fake: zeros after the area code. */
  phone: string;
}

/** How a person's name shows to connected Companies: in full, or as an alias ("Ana R."). */
export type NameShown = "full" | "alias";

/** Where a Contact Request stands: waiting for the person asked, or answered. */
export type ContactRequestState = "waiting" | "shared" | "declined";

/** A connected Company's ask for one person's email and phone, which only that person answers. */
export interface ContactRequest {
  /** The Company that asked: "me" for Kalayaan Foods, or another Company's id. */
  from: string;
  /** The person asked, by id. */
  person: string;
  day: number;
  state: ContactRequestState;
}

/** What a viewer can do about a person's email and phone: ask, wait for an answer, or read them.
 * A declined request reads as still asked: the person who asked isn't told. */
export type ContactAsk = "open" | "asked" | "shared";

/** One person as another Company sees them: their shown name (an alias, if they chose one), their
 * title unless hidden, their role, and their email and phone once they shared them with the
 * viewer. */
export interface PersonView {
  id: string;
  name: string;
  firstName: string;
  title: string | null;
  role: string;
  contact: Pick<Person, "email" | "phone"> | null;
  ask: ContactAsk;
}

/** What one Company may see of another's people: nothing beyond the basics before it claims, no
 * people until the two are connected, then each person as they choose to be seen. */
export type PeopleShown =
  { kind: "basics" } | { kind: "not-connected" } | { kind: "people"; people: PersonView[] };

/** One person on the people page: their role's label and plain line, whether they are the
 * signed-in person, and what the signed-in person may do to them. */
export interface PersonRow {
  person: Person;
  role: string;
  line: string;
  you: boolean;
  canMakePrimary: boolean;
  canRemove: boolean;
  /** The Companies whose Contact Request waits for this colleague. Empty on the signed-in
   * person's own row: theirs wait on the privacy page. */
  waitingFrom: string[];
}

/** The Contact Requests to the signed-in person: those waiting for an answer, by the Company that
 * asked, and the Companies they have shared their details with. */
export interface MyContactRequests {
  waiting: { from: string; name: string }[];
  sharedWith: string[];
}

export type RuleKey =
  "list" | "profile" | "reply" | "ask" | "conn" | "meet" | "deal" | "testimonial" | "invite";

export interface Rule {
  pts: number;
  label: string;
  limit: string;
}

export interface LedgerEntry {
  day: number;
  key: RuleKey;
  pts: number;
  label: string;
  co: string | null;
}

/** The five Interest Signals, plus a community manager's intro. */
export type SignalKind = "search" | "viewed" | "saved" | "messaged" | "recommended" | "intro";

export interface Signal {
  co: string;
  type: SignalKind;
  detail: string;
  day: number;
}

/** See Interest Level in CONTEXT.md. */
export type InterestLevel = "Hot" | "Warm" | "New";

export interface TimelineEntry {
  day: number;
  text: string;
  /** Intent points this entry adds; null where the view shows no intent score, and on the
   * repeat-interest row, which adds none. */
  points: number | null;
}

export interface InterestedCompany {
  company: Company;
  level: InterestLevel;
  latest: Signal;
  summary: string;
  /** Oldest first: one row per kind per day, then a repeat-interest row once there are 3 days. */
  timeline: TimelineEntry[];
  /** "Connected" or "Messaged" once the Company has acted; null leaves Message as the action. */
  status: "Connected" | "Messaged" | null;
  /** A New Company with only search appearances, folded under light activity in the table. */
  light: boolean;
}

/** Free is the MVP. Growth and Pro are a labelled demo of possible future pricing. */
export type PlanView = "free" | "growth" | "pro";

/** One "View as" tier, copied from the ComDash prototype as a demo of possible future pricing. */
export interface PlanViewRules {
  label: string;
  intentScore: boolean;
  /** Whether interest from other chambers is listed, named or not. */
  otherChambers: boolean;
  /** Whose names show: nobody's, the user's own chamber's, or every chamber's. */
  names: "none" | "own" | "all";
  /** How many interested Companies the table lists, or null for all of them. */
  rowsShown: number | null;
  /** How many search terms show, or null for all of them. */
  termsShown: number | null;
  /** Whether alerts name the Company, or come weekly without names. */
  namedAlerts: boolean;
  /** AI Lead Agent engagements a month, with how many are left when the demo starts. */
  agent: { left: number; max: number } | null;
  /** Which chambers the tier reaches, for the plan line. */
  reach: string | null;
  /** What an upgrade button says once it has opened this tier. */
  opened: string;
}

/** What a tier offers next, under the interested companies, and the tier it opens. */
export interface PlanUpsell {
  text: string;
  button: string;
  to: PlanView;
}

/** An alert from a week, without the Company's name. */
export interface WeeklyAlert {
  week: string;
  text: string;
}

/** The search terms a tier shows, and how many more it keeps for the next tier. */
export interface PlanTerms {
  shown: SearchTerm[];
  more: number;
  moreGaps: number;
}

/** An interested Company as the selected view shows it. */
export interface InterestRow extends InterestedCompany {
  /** Only on Growth and Pro. */
  score: number | null;
  /** Whether the tier hides the Company's name, industry, city and latest signal. */
  hidden: boolean;
  /** The other chamber's name, only on Pro; null for the user's own chamber. */
  chamber: string | null;
  /** Whether Message and Connect apply. Companies in other chambers are a demo view only. */
  actionable: boolean;
}

export interface ProfileUpdate {
  co: string;
  day: number;
  text: string;
}

export type ConnectionItemKind = "ask" | "win" | "update";

/** One item in "From your connections". */
export interface ConnectionItem {
  id: string;
  kind: ConnectionItemKind;
  /** Such as "Ask" or "Profile update". */
  label: string;
  company: Company;
  day: number | null;
  title: string;
  text: string;
  /** The ask a reply answers; null for wins and profile updates. */
  askId: string | null;
  answered: boolean;
}

export interface Suggestion {
  company: Company;
  why: string;
}

/** A Connection, or a Connection Request the Company sent. */
export type ConnStatus = "pending" | "connected";

export interface ConnectionRow {
  company: Company;
  status: ConnStatus;
}

/** One ComDash Figure: a tile in ComDash's top row, and the report it links to further down. */
export interface ComDashFigure {
  key: FigureKey;
  label: string;
  value: number;
  /** Such as "38%" or "3 more than before"; null until there is a previous period. */
  change: string | null;
  trend: "up" | "down" | "same" | null;
  /** The id of its report on the Overview, which the tile links to. */
  anchor: string;
  /** Its report's heading. */
  report: string;
  /** What its report says while it lists no one. */
  empty: string;
  /** Whether the tile offers to start the agent: one of the agent's Figures, still at 0. */
  startAgent: boolean;
}

/** One line of a Figure's report: the Company, when or how it happened, and why, if it says. */
export interface FigureRow {
  id: string;
  company: Company;
  when: string;
  detail: string | null;
}

export interface VisibilityDay {
  day: number;
  searches: number;
  recommendations: number;
}

export interface FunnelStep {
  label: string;
  count: number;
  /** Such as "42%" or "9.1%" of the step before; null for the first step, a step of 0 or after
   * an empty one. */
  ofPrevious: string | null;
}

export interface Funnel {
  steps: FunnelStep[];
  /** The tip for the biggest drop; null when no step loses anyone. */
  suggestion: string | null;
}

export interface DashAlert {
  day: number;
  text: string;
}

export interface CountRow {
  label: string;
  count: number;
}

export interface SearchTerm {
  term: string;
  count: number;
  gap: boolean;
  /** Added from its gap line and now saved on the profile. */
  added: boolean;
}

/** Profile editor fields that ComDash can open with focus. */
export type ProfileField = "about" | "products" | "project";

/** The single most useful thing to do, in the fixed 8-step order. */
export type NextAction = { rank: number; reason: string } & (
  | { kind: "drafts"; threads: string[] }
  | { kind: "leads"; left: number; total: number }
  | { kind: "ask"; asks: Ask[] }
  | { kind: "hot"; lead: InterestedCompany }
  | { kind: "requests"; companies: string[] }
  | { kind: "gap"; gap: SearchTerm }
  | { kind: "fresh"; days: number }
  | { kind: "clear" }
);

export interface Note {
  type: string;
  co: string | null;
  day: number;
  text: string;
  read: boolean;
}

export interface NoteGroup {
  type: string;
  day: number;
  items: Note[];
}

export interface Message {
  from: "me" | "them" | "sys";
  text: string;
  day: number;
  ai?: boolean;
}

export interface Thread {
  id: string;
  co: string;
  msgs: Message[];
  metDone: number;
  dealDone: number;
  unread?: boolean;
  note?: string;
  met?: "waiting" | null;
  deal?: "waiting" | null;
  handoff?: boolean;
  askId?: string;
  askDone?: boolean;
  draftedFor?: string | null;
}

export interface Draft {
  text: string;
  ai: boolean;
}

export interface Ask {
  id: string;
  co: string;
  text: string;
  resp: number;
  notified?: number;
  names?: string[];
  now?: string[];
  later?: string[];
  day?: number;
  answered?: boolean;
}

/** A Testimonial on the Success Wall, naming both Companies. */
export interface Win {
  a: string;
  b: string;
  need: string;
  got: string;
  /** The day it was posted. It shows on the Success Wall from that day. */
  day: number;
}

/** A deal two Companies confirmed, with the Testimonial the first of them posted that day. */
export interface Deal {
  /** Company ids. */
  a: string;
  b: string;
  /** The day both Companies confirmed it. */
  day: number;
  testimonial?: { need: string; got: string };
}

export interface Invite {
  name: string;
  via: string;
  joined: boolean;
}

export interface Digest {
  day: number;
  leads: number;
  viewers: string[];
  searches: number;
  requests: number;
  asks: number;
  moved: number;
  rank: number;
}

export interface LogEntry {
  day: number;
  what: string;
  why: string;
}

export type TextField =
  | "agentType"
  | "agentNeed"
  | "about"
  | "ask"
  | "need"
  | "got"
  | "invite"
  | "inviteVia"
  | "query"
  | "broadcast"
  | "introA"
  | "introB"
  | "products"
  | "project";

export type AiField = "aboutAi" | "askAi" | "needAi" | "gotAi";

export type Forms = Record<TextField, string> & Record<AiField, boolean>;

export interface Flags {
  claimed?: boolean;
  dashSeen?: boolean;
  listActed?: boolean;
  listDay?: number;
  sent?: boolean;
  asked?: boolean;
  deal?: boolean;
  posted?: boolean;
  digestRead?: boolean;
  digestReady?: boolean;
}

export interface AgentCandidate {
  id: string;
  /** The six desk categories of the Match Score, scored before any talk. */
  cats: number[];
  /** Their sum, out of 90. */
  desk: number;
  status: "agent" | "unclaimed" | "optout";
  /** For an engaged candidate, the qualification points (the seventh category, out of 10) each
   * round of its talk earns. Empty for a candidate the agent didn't engage. */
  gains: number[];
}

/** The two moments a person must approve before the agent shares more. */
export type AgentApproval = "pricing" | "schedule";

/** An appointment the agent booked: with whom, and when. */
export interface AgentBooking {
  id: string;
  when: string;
}

export interface AgentRun {
  /** The day the run started. */
  day: number;
  type: string;
  need: string;
  /** Every company the Mandate found, by desk score. */
  cands: AgentCandidate[];
  /** The candidates the agent talks to at once: the eligible ones, up to the engagement limit. */
  engaged: AgentCandidate[];
  /** How many rounds of talks have been played. */
  round: number;
  decisions: Partial<Record<AgentApproval, "approve" | "decline">>;
  /** How many of the top three the person chose to meet, and which ones. */
  pick: { count: number | null; ids: string[] };
  booked: AgentBooking[];
}

export interface TeamRecord {
  claimDay: number | null;
  ai: boolean;
  period: number;
}

export interface TeamRow {
  goal: string;
  metric: string;
  now: string;
  target: string;
  ratio: number;
  ok: boolean;
}

export interface TeamQueueItem {
  id: string;
  name: string;
  why: string;
  act: "intro" | "remind";
  order: number;
}

export interface TeamData {
  D: number;
  /** The chamber's claimed members today, out of `of`, the Chamber Size, and the weekly active
   * target: half of those claimed. */
  claimed: number;
  of: number;
  target: number;
  /** The chamber's weekly active members today, and on any day. */
  wac: number;
  wacAt: (day: number) => number;
  rows: TeamRow[];
  queue: TeamQueueItem[];
  optOuts: number;
  aiPct: number;
  agent: TeamRow[];
  onTrack: number;
}

export interface SimState {
  claimed: boolean;
  claimStep: number;
  /** Whether the chamber's claim message shows before the first claim screen. Only Stop 2 of the
   * Pilot Preview opens on it. */
  claimMessageShown: boolean;
  me: MyCompany;
  ai: boolean;
  aiLog: { day: number; on: boolean; note: string }[];
  aiUsed: Record<number, number>;
  sel: string | null;
  day: number;
  joined: number;
  ledger: LedgerEntry[];
  lists: Record<number, string[]>;
  leadAct: Record<string, string>;
  conn: Record<string, ConnStatus>;
  skipCats: Record<string, number>;
  signals: Signal[];
  threads: Thread[];
  drafts: Record<string, Draft>;
  openThread: string | null;
  viewCo: string | null;
  asks: Ask[];
  /** Testimonials posted this session, newest first. Read the whole wall with successWall(). */
  wall: Win[];
  pendingT: { co: string }[];
  lastWin: Win | null;
  shares: Record<string, boolean>;
  invites: Invite[];
  reps: string[];
  announcements: { text: string; day: number }[];
  /** Every Intro made, by the Community Manager or by staff, newest first. */
  intros: Intro[];
  digest: Digest | null;
  rankAtMorning: number | null;
  cm: {
    stage: "idle" | "preview" | "building" | "done";
    built: number;
    imported: boolean;
    draft: string | null;
    spike: string | null;
  };
  extra: Company[];
  sharePreview: string | null;
  incoming: { co: string; day: number }[];
  pendingUntil: Record<string, number>;
  notes: Note[];
  log: LogEntry[];
  agent: AgentRun | null;
  /** Every AI Lead Agent run this session, oldest first, the open one included. The agent's two
   * ComDash Figures read these. */
  agentHistory: AgentRun[];
  handoffs: Record<string, AgentRun>;
  team: {
    tab: string;
    reminded: Record<string, number>;
    /** Claims that followed a staff reminder this session, by day. Read with claimDayOf(). */
    claimed: Record<string, number>;
    spikes: Record<string, string>;
    log: { day: number; text: string }[];
    agentRuns: number;
  };
  forms: Forms;
  flags: Flags;
  dismissedTerms: string[];
  /** Gap terms the Company chose to add to its profile. */
  addedTerms: string[];
  profileFocus: ProfileField | null;
  view: PlanView;
  /** Interest from Companies in other chambers, shown only on the Pro view. */
  otherSignals: Signal[];
  updates: ProfileUpdate[];
  replyDrafts: Record<string, Draft>;
  replied: string[];
  /** The Pilot Preview Stop the simulation is on, 0 being the Opening, or null in the full Demo. */
  preview: number | null;
  /** Whether the viewer has left the Pilot Preview's last Stop to look around the member's side
   * on their own. */
  exploring: boolean;
  /** Whether the Stop's side step is open, showing the same screen in another Seat. */
  sideStepShown: boolean;
  /** Every Contact Request made this session, asked by Kalayaan Foods or asked of its people. */
  contactRequests: ContactRequest[];
  /** Whether the prompt to name a backup admin was dismissed this session. */
  backupPromptDismissed: boolean;
  /** The demo tiers' AI Lead Agent engagements left this month, and the Companies sent to. */
  agentLeft: Record<PlanView, number>;
  agentSent: string[];
  laterItems: LaterItems;
}

/** The two switches for what is not in the MVP: possible future pricing, and the after-MVP
 * previews (the AI Lead Agent, the Team Dashboard and the Engine). */
export interface LaterItems {
  pricing: boolean;
  previews: boolean;
}
export type LaterItem = keyof LaterItems;

/** Whose view a Pilot Preview Stop shows. */
export type Seat = "community-manager" | "company" | "chamber-contact";

/** How a Stop's state is prepared. The simulation builds each one. */
export type StopState =
  "opening" | "member-list" | "before-claim" | "next-morning" | "two-weeks" | "agent-mandate";

/** A way from a Stop to the same screen in another Seat, and the words of the way there and back. */
export interface SideStep {
  seat: Seat;
  open: string;
  back: string;
}

/** The Pilot Preview's Opening (number 0) or one of its Stops. */
export interface PreviewStop {
  number: number;
  /** The simulation day it is set on, or null for the Opening and the closing Stop. */
  day: number | null;
  title: string;
  seat: Seat | null;
  /** The screen it opens on. */
  screen: string;
  /** Its own address: the screen, marked with the Stop. */
  href: string;
  state: StopState;
  /** The side step a Stop offers, if any. */
  sideStep?: SideStep;
}

export interface ToastAction {
  label: string;
  act: string;
  arg?: string;
}
