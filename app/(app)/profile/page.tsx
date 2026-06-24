"use client";

import React, { useState, useEffect } from "react";
import { User, Lock, Save, Loader2, Key } from "lucide-react";
import { getCurrentUser, updateCurrentUser } from "@/lib/api/client";
import ErrorMessage from "@/components/ui/ErrorMessage";
import { useLanguage } from "@/contexts/LanguageContext";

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

  useEffect(() => {
    fetchUser();
  }, []);

  const fetchUser = async () => {
    try {
      const data = await getCurrentUser();
      setUser(data);
      if (data) {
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
    return <div className="p-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-gray-400" /></div>;
  }

  return (
    <div className="max-w-2xl mx-auto py-8">
      <div className="page-header mb-8">
        <div>
          <div className="flex gap-2">
            <h1 className="text-2xl md:text-3xl font-bold">{t("sidebar.profile") || "Profile"}</h1>
            <User size={24} color="var(--accent)" />
          </div>
          <p className="text-sm text-gray-500 mt-1">Manage your account settings and password</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-medium text-gray-900 flex items-center gap-2">
            <User className="w-5 h-5 text-gray-500" /> Account Information
          </h2>
        </div>
        
        <div className="p-6">
          {error && <ErrorMessage message={error} />}
          {success && (
            <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-md text-sm border border-green-200">
              {success}
            </div>
          )}

          <div className="mb-6 flex items-center gap-3">
             <div className="w-12 h-12 bg-green-100 text-green-700 rounded-full flex items-center justify-center font-bold text-xl uppercase">
               {user?.username.charAt(0)}
             </div>
             <div>
               <p className="font-semibold text-gray-900">{user?.username}</p>
               <p className="text-xs text-gray-500 uppercase tracking-wider font-medium bg-gray-100 inline-block px-2 py-1 rounded mt-1">
                 Role: {user?.role_name}
               </p>
             </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                Username
              </label>
              <div className="relative rounded-md shadow-sm">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-4 w-4 text-gray-400" />
                </div>
                <input
                  type="text"
                  id="username"
                  className="pl-10 block w-full border-gray-300 rounded-md sm:text-sm focus:ring-green-500 focus:border-green-500"
                  style={{ padding: "0.5rem 0.75rem 0.5rem 2.5rem", border: "1px solid var(--border)", width: "100%", borderRadius: "0.375rem" }}
                  value={form.username}
                  onChange={(e) => setForm(f => ({ ...f, username: e.target.value }))}
                  required
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-200 mt-6">
              <h3 className="text-sm font-medium text-gray-900 mb-4 flex items-center gap-2">
                <Key className="w-4 h-4 text-gray-500" /> Change Password
              </h3>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    New Password <span className="text-gray-400 font-normal">(leave blank to keep current)</span>
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="password"
                      id="password"
                      className="pl-10 block w-full border-gray-300 rounded-md sm:text-sm focus:ring-green-500 focus:border-green-500"
                      style={{ padding: "0.5rem 0.75rem 0.5rem 2.5rem", border: "1px solid var(--border)", width: "100%", borderRadius: "0.375rem" }}
                      value={form.password}
                      onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))}
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm New Password
                  </label>
                  <div className="relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-4 w-4 text-gray-400" />
                    </div>
                    <input
                      type="password"
                      id="confirmPassword"
                      className="pl-10 block w-full border-gray-300 rounded-md sm:text-sm focus:ring-green-500 focus:border-green-500"
                      style={{ padding: "0.5rem 0.75rem 0.5rem 2.5rem", border: "1px solid var(--border)", width: "100%", borderRadius: "0.375rem" }}
                      value={form.confirmPassword}
                      onChange={(e) => setForm(f => ({ ...f, confirmPassword: e.target.value }))}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-6 border-t border-gray-200">
              <button
                type="submit"
                disabled={saving}
                className="btn-primary flex items-center gap-2"
              >
                {saving ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                ) : (
                  <><Save className="w-4 h-4" /> Save Changes</>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
