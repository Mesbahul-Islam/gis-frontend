import type { RouteObject } from "react-router";
import { RequireAuth } from "@/app/guards";
import { TaxonLayout } from "./components/TaxonLayout";
import TaxonListPage from "./pages/TaxonListPage";
import TaxonNewPage from "./pages/TaxonNewPage";
import TaxonOverviewPage from "./pages/TaxonOverviewPage";
import TaxonEditPage from "./pages/TaxonEditPage";
import TaxonPropertiesPage from "./pages/TaxonPropertiesPage";
import TaxonCultivationPage from "./pages/TaxonCultivationPage";
import TaxonGlobalDistributionPage from "./pages/TaxonGlobalDistributionPage";
import TaxonFinlandDistributionPage from "./pages/TaxonFinlandDistributionPage";
import TaxonOriginalHabitatPage from "./pages/TaxonOriginalHabitatPage";
import TaxonFinnishHabitatPage from "./pages/TaxonFinnishHabitatPage";
import TaxonPlannedHabitatPage from "./pages/TaxonPlannedHabitatPage";
import TaxonEnvironmentalIndicatorPage from "./pages/TaxonEnvironmentalIndicatorPage";
import TaxonAgreementsPage from "./pages/TaxonAgreementsPage";
import TaxonSynonymsPage from "./pages/TaxonSynonymsPage";
import TaxonOtherNamesPage from "./pages/TaxonOtherNamesPage";
import TaxonProtectionsPage from "./pages/TaxonProtectionsPage";
import TaxonPlantUsesPage from "./pages/TaxonPlantUsesPage";
import TaxonSamplesPage from "./pages/TaxonSamplesPage";

// The whole of /taxa needs a login, as the old taxa layout did.
// /taxa/:id/acquisitions/... live in the acquisitions routes (also guarded).
export const routes: RouteObject[] = [
  {
    element: <RequireAuth />,
    children: [
      { path: "taxa", element: <TaxonListPage /> },
      { path: "taxa/new", element: <TaxonNewPage /> },
      { path: "taxa/:id/edit", element: <TaxonEditPage /> },
      {
        path: "taxa/:id",
        element: <TaxonLayout />,
        children: [
          { index: true, element: <TaxonOverviewPage /> },
          { path: "properties", element: <TaxonPropertiesPage /> },
          { path: "cultivation", element: <TaxonCultivationPage /> },
          { path: "global-distribution", element: <TaxonGlobalDistributionPage /> },
          { path: "finland-distribution", element: <TaxonFinlandDistributionPage /> },
          { path: "original-habitat", element: <TaxonOriginalHabitatPage /> },
          { path: "finnish-habitat", element: <TaxonFinnishHabitatPage /> },
          { path: "planned-habitat", element: <TaxonPlannedHabitatPage /> },
          { path: "environmental-indicator", element: <TaxonEnvironmentalIndicatorPage /> },
          { path: "agreements", element: <TaxonAgreementsPage /> },
          { path: "synonyms", element: <TaxonSynonymsPage /> },
          { path: "other-names", element: <TaxonOtherNamesPage /> },
          { path: "protections", element: <TaxonProtectionsPage /> },
          { path: "plant-uses", element: <TaxonPlantUsesPage /> },
          { path: "samples", element: <TaxonSamplesPage /> },
        ],
      },
    ],
  },
];
