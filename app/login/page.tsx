"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Leaf, Loader2 } from "lucide-react";
import { login } from "@/lib/api/client";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useLanguage } from "@/contexts/LanguageContext";

import Link from "next/link";

function LoginForm() {
  const { t } = useLanguage();
  const router = useRouter();
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/home";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(username, password);
      router.push(next);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Login failed";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {error && <ErrorMessage message={error} />}
      <form onSubmit={handleSubmit} style={{ marginTop: error ? "1rem" : 0 }}>
        <div style={{ marginBottom: "1rem" }}>
          <label
            htmlFor="username"
            style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, marginBottom: "0.25rem" }}
          >
            {t("common.username")}
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            autoComplete="username"
            autoFocus
          />
        </div>
        <div style={{ marginBottom: "1.5rem" }}>
          <label
            htmlFor="password"
            style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, marginBottom: "0.25rem" }}
          >
            {t("common.password")}
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            autoComplete="current-password"
          />
        </div>
        <button
          type="submit"
          className="btn-primary"
          style={{ width: "100%", justifyContent: "center" }}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 size={15} className="animate-spin" /> {t("common.generating")}
            </>
          ) : (
            t("sidebar.login")
          )}
        </button>
      </form>
    </>
  );
}

export default function LoginPage() {
  const { t, language, setLanguage } = useLanguage();
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--background)",
        position: "relative"
      }}
    >
      <div style={{ position: "absolute", top: "1.5rem", right: "1.5rem" }}>
        <button
          type="button"
          onClick={() => setLanguage(language === "en" ? "fi" : "en")}
          className="btn-secondary btn-sm"
          style={{ fontWeight: 500, textTransform: "uppercase" }}
          title={language === "en" ? "Switch to Finnish" : "Vaihda englanniksi"}
        >
          {language === "en" ? "Suomi (FI)" : "English (EN)"}
        </button>
      </div>

      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          padding: "2rem",
          width: "100%",
          maxWidth: "380px",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "1.5rem" }}>
          <Link href="/home" style={{ textDecoration: "none", color: "inherit", display: "inline-block" }}>
            <Leaf size={32} color="var(--accent)" style={{ margin: "0 auto 0.5rem" }} />
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, margin: 0 }}>GIS</h1>
          </Link>
          <p style={{ color: "var(--muted)", fontSize: "0.875rem", margin: "0.25rem 0 0" }}>
            {t("home.overview")}
          </p>
        </div>
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
