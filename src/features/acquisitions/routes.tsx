import type { RouteObject } from "react-router";
import { RequireStaff } from "@/app/guards";
import { AcquisitionLayout } from "./components/AcquisitionLayout";
import AcquisitionListPage from "./pages/AcquisitionListPage";
import AcquisitionNewPage from "./pages/AcquisitionNewPage";
import AcquisitionOverviewPage from "./pages/AcquisitionOverviewPage";
import AcquisitionAlkuperatiedotPage from "./pages/AcquisitionAlkuperatiedotPage";
import AcquisitionCultivationPurposePage from "./pages/AcquisitionCultivationPurposePage";
import AcquisitionDepartmentPage from "./pages/AcquisitionDepartmentPage";
import AcquisitionSeedSituationPage from "./pages/AcquisitionSeedSituationPage";
import AcquisitionActionsPage from "./pages/AcquisitionActionsPage";
import AcquisitionIdentificationsPage from "./pages/AcquisitionIdentificationsPage";
import AcquisitionSamplesPage from "./pages/AcquisitionSamplesPage";
import AcquisitionInspectionsPage from "./pages/AcquisitionInspectionsPage";
import AcquisitionTarkastusmerkintaPage from "./pages/AcquisitionTarkastusmerkintaPage";
import TaxonAcquisitionNewPage from "./pages/TaxonAcquisitionNewPage";
import TaxonAcquisitionEditPage from "./pages/TaxonAcquisitionEditPage";

export const routes: RouteObject[] = [
  { path: "acquisitions", element: <AcquisitionListPage /> },
  {
    path: "acquisitions/:id",
    element: <AcquisitionLayout />,
    children: [
      { index: true, element: <AcquisitionOverviewPage /> },
      { path: "alkuperatiedot", element: <AcquisitionAlkuperatiedotPage /> },
      { path: "cultivation-purpose", element: <AcquisitionCultivationPurposePage /> },
      { path: "department", element: <AcquisitionDepartmentPage /> },
      { path: "seed-situation", element: <AcquisitionSeedSituationPage /> },
      { path: "actions", element: <AcquisitionActionsPage /> },
      { path: "identifications", element: <AcquisitionIdentificationsPage /> },
      { path: "samples", element: <AcquisitionSamplesPage /> },
      { path: "inspections", element: <AcquisitionInspectionsPage /> },
      {
        path: "department/:deptId/tarkastusmerkinta",
        element: <AcquisitionTarkastusmerkintaPage />,
      },
    ],
  },
  {
    // Creating and editing acquisitions: staff and the owner only.
    element: <RequireStaff />,
    children: [
      { path: "acquisitions/new", element: <AcquisitionNewPage /> },
      // Taxon-scoped acquisition forms sit beside the taxon layout, not inside it.
      { path: "taxa/:id/acquisitions/new", element: <TaxonAcquisitionNewPage /> },
      { path: "taxa/:id/acquisitions/:acqId/edit", element: <TaxonAcquisitionEditPage /> },
    ],
  },
];
