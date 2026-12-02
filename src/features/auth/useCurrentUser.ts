import { useQuery } from "@tanstack/react-query";
import { getCurrentUser, isAuthenticated } from "@/lib/api/client";
import { queryKeys } from "@/lib/queryKeys";

export type CurrentUser = { username: string; role_name: string };

/** The logged-in user, or `null` when there is no token (no API call is made then). */
export function useCurrentUser() {
  return useQuery<CurrentUser | null>({
    queryKey: queryKeys.detail("me", "current"),
    queryFn: () => (isAuthenticated() ? getCurrentUser() : Promise.resolve(null)),
  });
}
