import { Navigate, Outlet, useLocation } from "react-router";
import { Center } from "@astryxdesign/core/Center";
import { Spinner } from "@astryxdesign/core/Spinner";
import { isAuthenticated } from "@/lib/api/client";
import { useCurrentUser, type CurrentUser } from "@/features/auth/useCurrentUser";
import { canEdit, isOwner } from "@/features/auth/roles";
import { useLanguage } from "@/contexts/LanguageContext";

function LoginRedirect() {
  const { pathname, search } = useLocation();
  const next = encodeURIComponent(pathname + search);
  return <Navigate to={`/login?next=${next}`} replace />;
}

/** Layout route: renders its children only when a token is stored. */
export function RequireAuth() {
  if (!isAuthenticated()) return <LoginRedirect />;
  return <Outlet />;
}

/**
 * Shared role gate. Logged-out users go to /login, logged-in users without
 * the role go to /home. The backend enforces the same rule; this only keeps
 * people off pages whose actions would fail.
 */
function RequireRole({ allows }: { allows: (user: CurrentUser | null | undefined) => boolean }) {
  const { t } = useLanguage();
  const { data: user, isPending, isFetching } = useCurrentUser();
  if (!isAuthenticated()) return <LoginRedirect />;
  // A cached answer without the role (e.g. null from before login) may be
  // refetching: wait for it before ruling the user out.
  const isAllowed = allows(user);
  if (isPending || (isFetching && !isAllowed)) {
    return (
      <Center padding={6}>
        <Spinner aria-label={t("common.loading", "Loading…")} />
      </Center>
    );
  }
  if (!isAllowed) return <Navigate to="/home" replace />;
  return <Outlet />;
}

/** Layout route: the owner (admin role) only. */
export function RequireAdmin() {
  return <RequireRole allows={isOwner} />;
}

/** Layout route: staff and the owner, i.e. anyone who may change garden data. */
export function RequireStaff() {
  return <RequireRole allows={canEdit} />;
}
