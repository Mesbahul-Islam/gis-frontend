import type { RouteObject } from "react-router";
import { RequireAdmin } from "@/app/guards";
import AdminPage from "./pages/AdminPage";

export const routes: RouteObject[] = [
  { element: <RequireAdmin />, children: [{ path: "admin", element: <AdminPage /> }] },
];
