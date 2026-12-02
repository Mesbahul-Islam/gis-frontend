import type { RouteObject } from "react-router";
import ReportsPage from "./pages/ReportsPage";

// Public, as in the old app: its reports page had no login check of its own.
export const routes: RouteObject[] = [{ path: "reports", element: <ReportsPage /> }];
