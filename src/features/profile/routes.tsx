import type { RouteObject } from "react-router";
import { RequireAuth } from "@/app/guards";
import ProfilePage from "./pages/ProfilePage";

export const routes: RouteObject[] = [
  { element: <RequireAuth />, children: [{ path: "profile", element: <ProfilePage /> }] },
];
