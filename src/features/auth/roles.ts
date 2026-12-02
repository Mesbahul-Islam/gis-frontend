import type { CurrentUser } from "./useCurrentUser";

/**
 * The backend's three roles:
 * - "admin": the garden owner. Shown as "Owner" in the UI.
 * - "staff": garden staff. Can change garden data.
 * - "user":  the public. May log in and read, never change garden data.
 */
export type Role = "admin" | "staff" | "user";

/** Owner and staff may create, edit and delete garden data. */
export function canEdit(user: CurrentUser | null | undefined): boolean {
  return user?.role_name === "admin" || user?.role_name === "staff";
}

/** Only the owner manages users and runs the SQL report. */
export function isOwner(user: CurrentUser | null | undefined): boolean {
  return user?.role_name === "admin";
}

/** Translation key for a role's display name ("admin" → Owner). */
export function roleLabelKey(role: string): string {
  return role === "admin" || role === "staff" || role === "user" ? `roles.${role}` : "roles.unknown";
}
