import type { RouteObject } from "react-router";
import { RequireAuth } from "@/app/guards";
import SupplierListPage from "./pages/SupplierListPage";
import SupplierNewPage from "./pages/SupplierNewPage";
import SupplierDetailPage from "./pages/SupplierDetailPage";
import SupplierEditPage from "./pages/SupplierEditPage";

export const routes: RouteObject[] = [
  { path: "suppliers", element: <SupplierListPage /> },
  { path: "suppliers/:id", element: <SupplierDetailPage /> },
  {
    element: <RequireAuth />,
    children: [
      { path: "suppliers/new", element: <SupplierNewPage /> },
      { path: "suppliers/:id/edit", element: <SupplierEditPage /> },
    ],
  },
];
