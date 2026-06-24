import Sidebar from "@/components/layout/Sidebar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="app-main max-h-screen min-h-full" style={{ background: "var(--accent)" }}>
        <div className="page-wrapper bg-gray-50 h-full overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
