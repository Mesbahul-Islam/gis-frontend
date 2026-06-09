"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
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
} from "lucide-react";
import { isAuthenticated, logout } from "@/lib/api/client";

const publicNavItems = [
  { href: "/home", label: "Home", icon: LayoutDashboard },
  { href: "/taxa", label: "Taxa", icon: Leaf },
  { href: "/suppliers", label: "Suppliers", icon: Truck },
];

const authedNavItems = [
  { href: "/acquisitions", label: "Acquisitions", icon: Package },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [authed, setAuthed] = useState(false);

  useEffect(() => {
    setAuthed(isAuthenticated());
  }, [pathname]);

  function handleLogout() {
    logout();
    router.push("/login");
  }

  const sidebarWidth = collapsed ? "60px" : "240px";
  const acquisitionMatch = pathname.match(/^\/acquisitions\/(\d+)/);
  const acquisitionId = acquisitionMatch ? acquisitionMatch[1] : null;

  const content = (
    <div
      style={{
        width: sidebarWidth,
        height: "100vh",
        position: "sticky",
        top: 0,
        background: "var(--surface)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        transition: "width 0.2s ease",
        overflow: "hidden",
        flexShrink: 0,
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
          borderBottom: "1px solid var(--border)",
        }}
      >
        {!collapsed && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Leaf size={20} color="var(--accent)" />
            <span style={{ fontWeight: 700, fontSize: "1.1rem", color: "var(--accent)" }}>GIS</span>
          </div>
        )}
        {collapsed && <Leaf size={20} color="var(--accent)" />}
        <button
          className="btn-icon"
          onClick={() => setCollapsed((c) => !c)}
          style={{ display: collapsed ? "none" : "flex" }}
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      {collapsed && (
        <button
          className="btn-icon"
          onClick={() => setCollapsed(false)}
          style={{ margin: "0.5rem auto", display: "flex" }}
        >
          <ChevronRight size={16} />
        </button>
      )}

      {/* Nav */}
      <nav style={{ flex: 1, padding: "0.5rem 0" }}>
        {[...publicNavItems, ...(authed ? authedNavItems : [])].map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.625rem",
                padding: collapsed ? "0.625rem" : "0.625rem 1rem",
                justifyContent: collapsed ? "center" : "flex-start",
                background: active ? "var(--accent)" : "transparent",
                color: active ? "white" : "var(--foreground)",
                textDecoration: "none",
                fontSize: "0.875rem",
                fontWeight: active ? 600 : 400,
                transition: "background 0.15s",
              }}
            >
              <Icon size={18} />
              {!collapsed && <span>{label}</span>}
            </Link>
          );
        })}

        {/* Acquisition sub-navigation */}
        {!collapsed && acquisitionId && authed && (
          <div style={{ borderLeft: "2px solid var(--border)", marginLeft: "1.5rem" }}>
            {[
              { href: `/acquisitions/${acquisitionId}`, label: "Overview", exact: true },
              { href: `/acquisitions/${acquisitionId}/alkuperatiedot`, label: "Origin Data", exact: false },
              { href: `/acquisitions/${acquisitionId}/cultivation-purpose`, label: "Cultivation Purpose", exact: false },
              { href: `/acquisitions/${acquisitionId}/department`, label: "Department", exact: false },
            ].map(({ href, label, exact }) => {
              const subActive = exact ? pathname === href : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    display: "block",
                    padding: "0.4rem 0.75rem",
                    color: subActive ? "var(--accent)" : "var(--muted)",
                    textDecoration: "none",
                    fontSize: "0.8125rem",
                    fontWeight: subActive ? 600 : 400,
                    borderLeft: subActive ? "2px solid var(--accent)" : "2px solid transparent",
                    marginLeft: "-2px",
                  }}
                >
                  {label}
                </Link>
              );
            })}
          </div>
        )}
      </nav>

      {/* Auth button */}
      <div style={{ padding: collapsed ? "1rem 0" : "1rem", borderTop: "1px solid var(--border)" }}>
        {authed ? (
          <button
            onClick={handleLogout}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              justifyContent: collapsed ? "center" : "flex-start",
              background: "none",
              border: "1px solid var(--destructive)",
              borderRadius: "4px",
              cursor: "pointer",
              color: "var(--destructive)",
              fontSize: "0.875rem",
              fontWeight: 500,
              width: "100%",
              padding: collapsed ? "0.375rem" : "0.375rem 0.625rem",
            }}
          >
            <LogOut size={16} />
            {!collapsed && <span>Logout</span>}
          </button>
        ) : (
          <Link
            href="/login"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "0.5rem",
              justifyContent: collapsed ? "center" : "flex-start",
              color: "var(--muted)",
              textDecoration: "none",
              fontSize: "0.875rem",
              padding: "0.375rem",
            }}
          >
            <LogIn size={16} />
            {!collapsed && <span>Login</span>}
          </Link>
        )}
      </div>
    </div>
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
          border: "1px solid var(--border)",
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
