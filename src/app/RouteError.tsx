import { useRouteError } from "react-router";
import { ErrorState } from "@/components/ErrorState";

/**
 * Error element of the router: a page that throws while rendering shows this
 * banner instead of blanking the app. Under the "pages" route it renders
 * inside AppLayout's Outlet, so the shell and its navigation stay usable.
 */
export function RouteError() {
  const error = useRouteError();
  return <ErrorState error={error} />;
}
