import { useEffect } from "react";
import { isAuthenticated } from "@/lib/api/client";

export function useAuthGuard() {
  useEffect(() => {
    if (!isAuthenticated()) {
      window.location.href = `/login?next=${window.location.pathname}`;
    }
  }, []);
}
