import type { RouteObject } from "react-router";
import { RequireStaff } from "@/app/guards";
import SupplierListPage from "./pages/SupplierListPage";
import SupplierNewPage from "./pages/SupplierNewPage";
import SupplierDetailPage from "./pages/SupplierDetailPage";
import SupplierEditPage from "./pages/SupplierEditPage";

export const routes: RouteObject[] = [
  { path: "suppliers", element: <SupplierListPage /> },
  { path: "suppliers/:id", element: <SupplierDetailPage /> },
  {
    // Creating and editing suppliers: staff and the owner only.
    element: <RequireStaff />,
    children: [
      { path: "suppliers/new", element: <SupplierNewPage /> },
      { path: "suppliers/:id/edit", element: <SupplierEditPage /> },
    ],
  },
];
