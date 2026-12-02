import { taxonTabs, type EntityTab } from "@/features/taxa/components/taxonTabs";
import { acquisitionTabs } from "@/features/acquisitions/components/acquisitionTabs";

export type NavItem = { to: string; labelKey: string; icon: string };

const PUBLIC_ITEMS: NavItem[] = [
  { to: "/home", labelKey: "sidebar.dashboard", icon: "dashboard" },
  { to: "/acquisitions", labelKey: "sidebar.acquisitions", icon: "package" },
  { to: "/suppliers", labelKey: "sidebar.suppliers", icon: "truck" },
  { to: "/osastolla", labelKey: "sidebar.placements", icon: "leaf" },
];

const AUTHED_ITEMS: NavItem[] = [
  { to: "/taxa", labelKey: "sidebar.taxa", icon: "leaf" },
  { to: "/reports", labelKey: "sidebar.reports", icon: "report" },
];

const ADMIN_ITEM: NavItem = { to: "/admin", labelKey: "sidebar.admin", icon: "shield" };

/** The sidebar items, in the old sidebar's order. */
export function navItems({ authed, isAdmin }: { authed: boolean; isAdmin: boolean }): NavItem[] {
  if (!authed) return [...PUBLIC_ITEMS];
  return [...PUBLIC_ITEMS, ...AUTHED_ITEMS, ...(isAdmin ? [ADMIN_ITEM] : [])];
}

/** A sidebar item is current on its own path and every path below it. */
export function isNavItemActive(pathname: string, to: string): boolean {
  return pathname === to || pathname.startsWith(`${to}/`);
}

/** Whether an entity tab is the current one. */
export function isTabActive(pathname: string, tab: EntityTab): boolean {
  return tab.end ? pathname === tab.to : isNavItemActive(pathname, tab.to);
}

/**
 * On a taxon or acquisition page, the tabs to show under its sidebar item
 * (`parent`); null elsewhere. Matches numeric ids only, as the old sidebar did.
 */
export function entityTabs(pathname: string): { parent: string; tabs: EntityTab[] } | null {
  const acquisition = /^\/acquisitions\/(\d+)(?:\/|$)/.exec(pathname);
  if (acquisition) return { parent: "/acquisitions", tabs: acquisitionTabs(acquisition[1]) };
  const taxon = /^\/taxa\/(\d+)(?:\/|$)/.exec(pathname);
  if (taxon) return { parent: "/taxa", tabs: taxonTabs(taxon[1]) };
  return null;
}
