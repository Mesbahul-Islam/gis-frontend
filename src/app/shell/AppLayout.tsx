import type { ComponentType, SVGProps } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { useQueryClient } from "@tanstack/react-query";
import {
  FileText,
  Languages,
  LayoutDashboard,
  Leaf,
  LogIn,
  LogOut,
  Package,
  Shield,
  Truck,
  User,
} from "lucide-react";
import { AppShell } from "@astryxdesign/core/AppShell";
import { Icon } from "@astryxdesign/core/Icon";
import { NavIcon } from "@astryxdesign/core/NavIcon";
import {
  SideNav,
  SideNavHeading,
  SideNavItem,
  SideNavSection,
} from "@astryxdesign/core/SideNav";
import { isAuthenticated, logout } from "@/lib/api/client";
import { useCurrentUser } from "@/features/auth/useCurrentUser";
import { useLanguage } from "@/contexts/LanguageContext";
import { entityTabs, isNavItemActive, isTabActive, navItems } from "./nav";

// The Astryx icon set has no glyphs for these destinations, so they come from lucide.
const NAV_ICONS: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  dashboard: LayoutDashboard,
  package: Package,
  truck: Truck,
  leaf: Leaf,
  report: FileText,
  shield: Shield,
};

/**
 * The app frame for every page except /login: a collapsible side navigation
 * (built from `navItems`, with the current taxon's or acquisition's tabs as a
 * sub-list), the account section, the language switch, and the page. AppShell
 * owns the page padding; pages add none.
 */
export function AppLayout() {
  const { t, language, setLanguage } = useLanguage();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: user } = useCurrentUser();

  const authed = isAuthenticated();
  const isAdmin = authed && user?.role_name === "admin";
  const items = navItems({ authed, isAdmin });

  // As in the old sidebar, acquisition tabs are listed for logged-in users only.
  const section = entityTabs(pathname);
  const subNav = section && (section.parent !== "/acquisitions" || authed) ? section : null;

  function handleLogout() {
    logout();
    queryClient.clear();
    navigate("/login");
  }

  const account = authed ? (
    <SideNavSection title={user?.username ?? t("sidebar.account", "Account")}>
      <SideNavItem
        label={t("sidebar.profile", "Profile")}
        icon={User}
        href="/profile"
        isSelected={isNavItemActive(pathname, "/profile")}
      />
      <SideNavItem label={t("sidebar.logout", "Logout")} icon={LogOut} onClick={handleLogout} />
    </SideNavSection>
  ) : (
    <SideNavSection title={t("sidebar.account", "Account")} isHeaderHidden>
      <SideNavItem label={t("sidebar.login", "Login")} icon={LogIn} href="/login" />
    </SideNavSection>
  );

  return (
    <AppShell
      // The single owner of page padding: the side-nav template's content inset (6).
      // Pages never add outer padding of their own.
      contentPadding={6}
      sideNav={
        <SideNav
          collapsible
          header={
            <SideNavHeading
              heading={t("sidebar.appName", "GIS")}
              icon={<NavIcon icon={<Icon icon={Leaf} size="sm" />} />}
              headingHref="/home"
            />
          }
          footer={
            <>
              {account}
              <SideNavSection title={t("common.switchLanguage", "Suomi (FI)")} isHeaderHidden>
                <SideNavItem
                  label={t("common.switchLanguage", "Suomi (FI)")}
                  icon={Languages}
                  onClick={() => setLanguage(language === "en" ? "fi" : "en")}
                />
              </SideNavSection>
            </>
          }
        >
          <SideNavSection title={t("sidebar.menu", "Menu")} isHeaderHidden>
            {items.map((item) => {
              const tabs = subNav?.parent === item.to ? subNav.tabs : null;
              const isTabSelected = tabs?.some((tab) => isTabActive(pathname, tab)) ?? false;
              return (
                <SideNavItem
                  key={item.to}
                  label={t(item.labelKey)}
                  icon={NAV_ICONS[item.icon]}
                  href={item.to}
                  isSelected={isNavItemActive(pathname, item.to) && !isTabSelected}
                >
                  {tabs?.map((tab) => (
                    <SideNavItem
                      key={tab.to}
                      label={t(tab.labelKey)}
                      href={tab.to}
                      size="sm"
                      isSelected={isTabActive(pathname, tab)}
                    />
                  ))}
                </SideNavItem>
              );
            })}
          </SideNavSection>
        </SideNav>
      }
    >
      <Outlet />
    </AppShell>
  );
}
