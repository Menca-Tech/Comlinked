import { paths } from "@/paths";

/** ComDash's five tabs, in order. The AI Lead Agent's is part of the Pilot (ADR 0011), so every
 * tab shows whatever the after-MVP previews switch says. */
export const COMDASH_TABS = [
  { label: "Overview", href: paths.dashTabs.overview },
  { label: "Interest Signals", href: paths.dashTabs.signals },
  { label: "AI Lead Agent", href: paths.dashTabs.agent },
  { label: "Connections", href: paths.dashTabs.connections },
  { label: "Profile", href: paths.dashTabs.profile },
] as const;
