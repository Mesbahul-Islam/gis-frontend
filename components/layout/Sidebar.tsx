"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect, Fragment } from "react";
import {
  Leaf,
  LayoutDashboard,
  Package,
  Truck,
  LogIn,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  Shield,
  FileText,
  User,
} from "lucide-react";
import { isAuthenticated, logout, getCurrentUser } from "@/lib/api/client";
import { useLanguage } from "@/contexts/LanguageContext";

export default function Sidebar() {
  const { t, language, setLanguage } = useLanguage();
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authed, setAuthed] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const isAuth = isAuthenticated();
    setAuthed(isAuth);
    if (isAuth) {
      getCurrentUser().then(user => {
        setIsAdmin(user?.role_name === "admin");
      });
    } else {
      setIsAdmin(false);
    }
  }, [pathname]);

  function handleLogout() {
    logout();
    window.location.href = "/login";
  }

  const publicNavItems = [
    { href: "/home", label: t("sidebar.dashboard"), icon: LayoutDashboard },
    { href: "/acquisitions", label: t("sidebar.acquisitions"), icon: Package },
    { href: "/suppliers", label: t("sidebar.suppliers"), icon: Truck },
    { href: "/osastolla", label: t("sidebar.placements"), icon: Leaf },
  ];

  const authedNavItems = [
    { href: "/taxa", label: t("sidebar.taxa"), icon: Leaf },
    { href: "/reports", label: t("sidebar.reports"), icon: FileText },
  ];

  const currentAuthedNavItems = [...authedNavItems];
  if (isAdmin) {
    currentAuthedNavItems.push({ href: "/admin", label: t("sidebar.admin"), icon: Shield });
  }

  const sidebarWidth = collapsed ? "60px" : "240px";
  const acquisitionMatch = pathname.match(/^\/acquisitions\/(\d+)/);
  const acquisitionId = acquisitionMatch ? acquisitionMatch[1] : null;
  const taxonMatch = pathname.match(/^\/taxa\/(\d+)/);
  const taxonId = taxonMatch ? taxonMatch[1] : null;

  const content = (
    <div
      style={{
        width: sidebarWidth,
        height: "100vh",
        position: "sticky",
        top: 0,
        display: "flex",
        flexDirection: "column",
        transition: "width 0.2s ease",
        overflow: "auto",
        overflowX: "hidden",
        flexShrink: 0,
        background: "var(--accent)",
      }}
    >
      {/* Logo */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "0.5rem",
          padding: collapsed ? "1rem 0" : "1rem 1rem",
          justifyContent: collapsed ? "center" : "space-between",
        }}
      >
        {!collapsed && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <div>
              <Leaf size={20} color="white" />
            </div>
            <span style={{ fontWeight: 700, fontSize: "1.1rem", color: "white" }}>GIS</span>
          </div>
        )}
        {collapsed && <Leaf size={20} color="white" />}
        <button
          className="btn-icon"
          onClick={() => setCollapsed((c) => !c)}
          style={{ display: collapsed ? "none" : "flex", color: "rgba(255,255,255,0.7)" }}
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      {collapsed && (
        <button
          className="btn-icon"
          onClick={() => setCollapsed(false)}
          style={{ margin: "0.5rem auto", display: "flex", color: "rgba(255,255,255,0.7)" }}
        >
          <ChevronRight size={16} />
        </button>
      )}

      {/* Nav */}
      <nav style={{ flex: 1, padding: "0.5rem 0" }}>
        {[...publicNavItems, ...(authed ? currentAuthedNavItems : [])].map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Fragment key={href}>
              <Link
                href={href}
                onClick={() => setMobileOpen(false)}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.625rem",
                  padding: collapsed ? "0.625rem" : "0.625rem 1rem",
                  justifyContent: collapsed ? "center" : "flex-start",
                  background: active ? "var(--surface)" : "transparent",
                  color: active ? "var(--accent)" : "white",
                  textDecoration: "none",
                  fontSize: "0.875rem",
                  fontWeight: active ? 600 : 400,
                  transition: "background 0.15s",
                }}
                className=" !rounded-r-4xl"
              >
                <Icon size={18} />
                {!collapsed && <span>{label}</span>}
              </Link>

              {/* Taxon sub-navigation */}
              {href === "/taxa" && !collapsed && taxonId && !acquisitionId && (
                <div style={{ borderLeft: "2px solid rgba(255,255,255,0.25)", marginLeft: "1.5rem" }}>
                  {[
                    { href: `/taxa/${taxonId}`, label: t('taxa.tabs.overview'), exact: true },
                    { href: `/taxa/${taxonId}/properties`, label: t('taxa.tabs.properties'), exact: false },
                    { href: `/taxa/${taxonId}/cultivation`, label: t('taxa.tabs.cultivationData'), exact: false },
                    { href: `/taxa/${taxonId}/global-distribution`, label: t('taxa.tabs.globalDistribution'), exact: false },
                    { href: `/taxa/${taxonId}/finland-distribution`, label: t('taxa.tabs.finlandDistribution'), exact: false },
                    { href: `/taxa/${taxonId}/original-habitat`, label: t('taxa.tabs.originalHabitat'), exact: false },
                    { href: `/taxa/${taxonId}/finnish-habitat`, label: t('taxa.tabs.finnishHabitat'), exact: false },
                    { href: `/taxa/${taxonId}/planned-habitat`, label: t('taxa.tabs.plannedHabitat'), exact: false },
                    { href: `/taxa/${taxonId}/environmental-indicator`, label: t('taxa.tabs.environmentalIndicator'), exact: false },
                    { href: `/taxa/${taxonId}/agreements`, label: t('taxa.tabs.agreements'), exact: false },
                    { href: `/taxa/${taxonId}/synonyms`, label: t('taxa.tabs.synonyms'), exact: false },
                    { href: `/taxa/${taxonId}/other-names`, label: t('taxa.tabs.otherNames'), exact: false },
                    { href: `/taxa/${taxonId}/protections`, label: t('taxa.tabs.protections'), exact: false },
                    { href: `/taxa/${taxonId}/plant-uses`, label: t('taxa.tabs.plantUses'), exact: false },
                    { href: `/taxa/${taxonId}/samples`, label: t('taxa.tabs.samples'), exact: false },
                  ].map((sub) => {
                    const subActive = sub.exact ? pathname === sub.href : pathname.startsWith(sub.href);
                    return (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={() => setMobileOpen(false)}
                        style={{
                          display: "block",
                          padding: "0.4rem 0.75rem",
                          color: subActive ? "white" : "rgba(255,255,255,0.6)",
                          textDecoration: "none",
                          fontSize: "0.8125rem",
                          fontWeight: subActive ? 600 : 400,
                          borderLeft: subActive ? "2px solid white" : "2px solid transparent",
                          marginLeft: "-2px",
                        }}
                      >
                        {sub.label}
                      </Link>
                    );
                  })}
                </div>
              )}

              {/* Acquisition sub-navigation */}
              {href === "/acquisitions" && !collapsed && acquisitionId && authed && (
                <div style={{ borderLeft: "2px solid rgba(255,255,255,0.25)", marginLeft: "1.5rem" }}>
                  {[
                    { href: `/acquisitions/${acquisitionId}`, label: t('acquisitions.tabs.overview'), exact: true },
                    { href: `/acquisitions/${acquisitionId}/alkuperatiedot`, label: t('acquisitions.tabs.originData'), exact: false },
                    { href: `/acquisitions/${acquisitionId}/cultivation-purpose`, label: t('acquisitions.tabs.cultivationPurpose'), exact: false },
                    { href: `/acquisitions/${acquisitionId}/department`, label: t('acquisitions.tabs.department'), exact: false },
                    { href: `/acquisitions/${acquisitionId}/seed-situation`, label: t('acquisitions.tabs.seedSituation'), exact: false },
                    { href: `/acquisitions/${acquisitionId}/actions`, label: t('acquisitions.tabs.actionLog'), exact: false },
                    { href: `/acquisitions/${acquisitionId}/identifications`, label: t('acquisitions.tabs.identificationLog'), exact: false },
                    { href: `/acquisitions/${acquisitionId}/samples`, label: t('acquisitions.tabs.sampleInformation'), exact: false },
                  ].map((sub) => {
                    const subActive = sub.exact ? pathname === sub.href : pathname.startsWith(sub.href);
                    return (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        onClick={() => setMobileOpen(false)}
                        style={{
                          display: "block",
                          padding: "0.4rem 0.75rem",
                          color: subActive ? "white" : "rgba(255,255,255,0.6)",
                          textDecoration: "none",
                          fontSize: "0.8125rem",
                          fontWeight: subActive ? 600 : 400,
                          borderLeft: subActive ? "2px solid white" : "2px solid transparent",
                          marginLeft: "-2px",
                        }}
                      >
                        {sub.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </Fragment>
          );
        })}
      </nav>

      {/* Language Switcher */}
      <div style={{
        padding: collapsed ? "0.5rem 0" : "0.5rem 1rem",
        display: "flex",
        justifyContent: collapsed ? "center" : "flex-start",
        borderTop: "1px solid rgba(255,255,255,0.1)",
      }}>
        <button
          onClick={() => setLanguage(language === "en" ? "fi" : "en")}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            background: "transparent",
            color: "rgba(255,255,255,0.8)",
            border: "none",
            cursor: "pointer",
            fontSize: "0.875rem",
            fontWeight: 500,
          }}
        >
          {language === "en" ? "🇬🇧 EN" : "🇫🇮 FI"}
        </button>
      </div>

      {/* Auth button */}
      <div style={{
        padding: collapsed ? "1rem 0" : "0.5rem",
      }} className="cursor-pointer">
        {authed ? (
          <>
            <Link
              href="/profile"
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.625rem",
                padding: collapsed ? "0.625rem" : "0.625rem 1rem",
                justifyContent: collapsed ? "center" : "flex-start",
                color: "var(--surface)",
                textDecoration: "none",
                fontSize: "0.875rem",
                fontWeight: 400,
                marginBottom: "0.5rem",
              }}
              className="cursor-pointer w-full "
            >
              <User size={18} />
              {!collapsed && <span>{t("sidebar.profile")}</span>}
            </Link>
            <button
              onClick={handleLogout}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.625rem",
                padding: collapsed ? "0.625rem" : "0.625rem 1rem",
                justifyContent: collapsed ? "center" : "flex-start",
                color: "var(--surface)",
                textDecoration: "none",
                fontSize: "0.875rem",
                fontWeight: 400,
              }}
              className="cursor-pointer w-full "
            >
              <LogOut size={18} />
              {!collapsed && <span>{t("sidebar.logout")}</span>}
            </button>
          </>
        ) : (
          <Link
            href="/login"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              justifyContent: collapsed ? "center" : "flex-start",
              color: "var(--surface)", textDecoration: "none",
              fontSize: "0.875rem",
              padding: "0.375rem",
            }}
          >
            <LogIn size={16} />
            {!collapsed && <span>{t("sidebar.login")}</span>}
          </Link>
        )}
      </div>
    </div >
  );

  return (
    <>
      {/* Desktop sidebar */}
      <div className="sidebar-desktop" style={{ display: "flex" }}>
        {content}
      </div>

      {/* Mobile hamburger */}
      <button
        className="sidebar-mobile-toggle btn-icon"
        onClick={() => setMobileOpen(true)}
        style={{
          display: "none",
          position: "fixed",
          top: "1rem",
          left: "1rem",
          zIndex: 50,
          background: "var(--surface)",
          // border: "1px solid var(--border)",
          padding: "0.375rem",
        }}
      >
        <Menu size={20} />
      </button>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100,
            display: "flex",
          }}
        >
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: "rgba(0,0,0,0.4)",
            }}
            onClick={() => setMobileOpen(false)}
          />
          <div style={{ position: "relative", zIndex: 1, width: "240px" }}>
            <button
              className="btn-icon"
              onClick={() => setMobileOpen(false)}
              style={{
                position: "absolute",
                top: "0.75rem",
                right: "0.75rem",
                zIndex: 2,
              }}
            >
              <X size={18} />
            </button>
            {content}
          </div>
        </div>
      )}

      <style>{`
        @media (max-width: 768px) {
          .sidebar-desktop { display: none !important; }
          .sidebar-mobile-toggle { display: flex !important; }
        }
      `}</style>
    </>
  );
}
