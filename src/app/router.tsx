import { createBrowserRouter, Navigate, Outlet, type RouteObject } from "react-router";
import { routes as authRoutes } from "@/features/auth/routes";
import { routes as homeRoutes } from "@/features/home/routes";
import { routes as profileRoutes } from "@/features/profile/routes";
import { routes as adminRoutes } from "@/features/admin/routes";
import { routes as placementRoutes } from "@/features/placements/routes";
import { routes as reportRoutes } from "@/features/reports/routes";
import { routes as supplierRoutes } from "@/features/suppliers/routes";
import { routes as taxaRoutes } from "@/features/taxa/routes";
import { routes as acquisitionRoutes } from "@/features/acquisitions/routes";
import NotFoundPage from "./NotFoundPage";
import { RouteError } from "./RouteError";
import { AppLayout } from "./shell/AppLayout";

/**
 * One root route holds everything. /login is a direct child, so it gets no
 * app shell; every other page sits under the "app" layout route, AppLayout.
 *
 * Error elements: a page that throws is caught by the pathless "pages" route,
 * so its ErrorState renders inside the shell. "app" (AppLayout itself failing)
 * and "root" (e.g. /login failing) catch the rest, without the shell.
 */
export const routeObjects: RouteObject[] = [
  {
    id: "root",
    element: <Outlet />,
    errorElement: <RouteError />,
    children: [
      ...authRoutes,
      {
        id: "app",
        path: "/",
        element: <AppLayout />,
        errorElement: <RouteError />,
        children: [
          {
            id: "pages",
            errorElement: <RouteError />,
            children: [
              { index: true, element: <Navigate to="/home" replace /> },
              ...homeRoutes,
              ...profileRoutes,
              ...adminRoutes,
              ...placementRoutes,
              ...reportRoutes,
              ...supplierRoutes,
              ...taxaRoutes,
              ...acquisitionRoutes,
              { path: "*", element: <NotFoundPage /> },
            ],
          },
        ],
      },
    ],
  },
];

export const router = createBrowserRouter(routeObjects);
