import { Navigate, Outlet, useLocation } from "react-router";
import { Center } from "@astryxdesign/core/Center";
import { Spinner } from "@astryxdesign/core/Spinner";
import { isAuthenticated } from "@/lib/api/client";
import { useCurrentUser } from "@/features/auth/useCurrentUser";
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

/** Layout route: admins only. Logged-out users go to /login, other users to /home. */
export function RequireAdmin() {
  const { t } = useLanguage();
  const { data: user, isPending } = useCurrentUser();
  if (!isAuthenticated()) return <LoginRedirect />;
  if (isPending) {
    return (
      <Center padding={6}>
        <Spinner aria-label={t("common.loading", "Loading…")} />
      </Center>
    );
  }
  if (user?.role_name !== "admin") return <Navigate to="/home" replace />;
  return <Outlet />;
}
