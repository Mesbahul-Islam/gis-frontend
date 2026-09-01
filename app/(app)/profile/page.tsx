"use client";

import React, { useState, useEffect } from "react";
import { User, Save, Loader2, Key } from "lucide-react";
import { getCurrentUser, updateCurrentUser } from "@/lib/api/client";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useLanguage } from "@/contexts/LanguageContext";
import { useAuthGuard } from "@/hooks/useAuthGuard";

export default function ProfilePage() {
  const { t } = useLanguage();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [user, setUser] = useState<{ username: string, role_name: string } | null>(null);

  const [form, setForm] = useState({
    username: "",
    password: "",
    confirmPassword: ""
  });

  useAuthGuard();

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const data = await getCurrentUser();
      if (data) {
        setUser(data);
        setForm(f => ({ ...f, username: data.username }));
      }
    } catch (e: any) {
      setError("Failed to load user profile");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (form.password && form.password !== form.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setSaving(true);
    try {
      const payload: any = {};
      if (form.username !== user?.username) {
        payload.username = form.username;
      }
      if (form.password) {
        payload.password = form.password;
      }

      if (Object.keys(payload).length === 0) {
        setSuccess("No changes to save.");
        setSaving(false);
        return;
      }

      const updatedUser = await updateCurrentUser(payload);
      setUser(updatedUser);
      setSuccess("Profile updated successfully!");
      setForm(f => ({ ...f, password: "", confirmPassword: "" }));
    } catch (e: any) {
      setError(e.message || "Failed to update profile");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "2rem", color: "var(--muted)" }}>
        <Loader2 size={16} className="animate-spin" /> Loading...
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 flex items-center gap-2">
        <div className="page-header__title">
          <User size={22} color="var(--accent)" />
          <h1 style={{ fontSize: "1.25rem", fontWeight: 700, margin: 0 }}>{t("sidebar.profile") || "Profile"}</h1>
        </div>
      </div>

      {error && <ErrorMessage message={error} />}
      {success && (
        <div style={{ marginBottom: "1rem", padding: "0.75rem 1rem", borderRadius: "0.5rem", fontSize: "0.875rem", backgroundColor: "#f0fdf4", color: "#15803d", border: "1px solid #bbf7d0" }}>
          {success}
        </div>
      )}

      <div className="card" style={{ marginBottom: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <div style={{ width: "3rem", height: "3rem", borderRadius: "50%", backgroundColor: "var(--accent)", color: "white", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "1.25rem", textTransform: "uppercase" }}>
            {user?.username.charAt(0)}
          </div>
          <div>
            <p style={{ fontWeight: 600, margin: 0 }}>{user?.username}</p>
            <p style={{ fontSize: "0.75rem", color: "var(--muted)", textTransform: "uppercase", letterSpacing: "0.03em", fontWeight: 500, margin: "0.25rem 0 0" }}>
              Role: {user?.role_name}
            </p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: "1rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <User size={16} color="var(--muted)" /> Account Information
          </h2>

          <div className="form-row">
            <label htmlFor="username" style={{ fontSize: "0.875rem", fontWeight: 500 }}>Username</label>
            <input
              type="text"
              id="username"
              value={form.username}
              onChange={(e) => setForm(f => ({ ...f, username: e.target.value }))}
              required
            />
          </div>
        </div>

        <div className="card" style={{ marginBottom: "1rem" }}>
          <h2 style={{ fontSize: "1rem", fontWeight: 600, margin: "0 0 1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Key size={16} color="var(--muted)" /> Change Password
          </h2>

          <div className="form-row">
            <label htmlFor="password" style={{ fontSize: "0.875rem", fontWeight: 500 }}>
              New Password<br />
              <span style={{ fontSize: "0.75rem", color: "var(--muted)", fontWeight: 400 }}>(leave blank to keep current)</span>
            </label>
            <input
              type="password"
              id="password"
              value={form.password}
              onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
            />
          </div>

          <div className="form-row">
            <label htmlFor="confirmPassword" style={{ fontSize: "0.875rem", fontWeight: 500 }}>Confirm New Password</label>
            <input
              type="password"
              id="confirmPassword"
              value={form.confirmPassword}
              onChange={(e) => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? (
              <><Loader2 size={14} className="animate-spin" /> Saving...</>
            ) : (
              <><Save size={14} /> Save Changes</>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
