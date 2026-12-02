import { canEdit, isOwner, roleLabelKey } from "./roles";
import { en } from "@/locales/en";
import { fi } from "@/locales/fi";

const owner = { username: "o", role_name: "admin" };
const staff = { username: "s", role_name: "staff" };
const publicUser = { username: "p", role_name: "user" };

describe("roles", () => {
  it("lets the owner and staff edit, not public users or visitors", () => {
    expect(canEdit(owner)).toBe(true);
    expect(canEdit(staff)).toBe(true);
    expect(canEdit(publicUser)).toBe(false);
    expect(canEdit(null)).toBe(false);
    expect(canEdit(undefined)).toBe(false);
  });

  it("treats only the admin role as the owner", () => {
    expect(isOwner(owner)).toBe(true);
    expect(isOwner(staff)).toBe(false);
    expect(isOwner(publicUser)).toBe(false);
    expect(isOwner(null)).toBe(false);
  });

  it("shows admin as Owner, in both languages", () => {
    expect(roleLabelKey("admin")).toBe("roles.admin");
    expect(roleLabelKey("something")).toBe("roles.unknown");
    expect(en.roles.admin).toBe("Owner");
    expect(fi.roles.admin).toBe("Omistaja");
    for (const key of ["admin", "staff", "user", "unknown"] as const) {
      expect(typeof en.roles[key]).toBe("string");
      expect(typeof fi.roles[key]).toBe("string");
    }
  });
});
