"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import TaxonReportForm from "./TaxonReportForm";
import AcquisitionReportForm from "./AcquisitionReportForm";
import CompilationReportForm from "./CompilationReportForm";
import SpecialCollectionReportForm from "./SpecialCollectionReportForm";
import SuppeaOsastoReportForm from "./SuppeaOsastoReportForm";
import LaajaOsastoReportForm from "./LaajaOsastoReportForm";
import LahettajaReportForm from "./LahettajaReportForm";
import LappuReportForm from "./LappuReportForm";
import SiemenReportForm from "./SiemenReportForm";
import OsastoListausReportForm from "./OsastoListausReportForm";
import LahettajaViiteReportForm from "./LahettajaViiteReportForm";
import SqlReportForm from "./SqlReportForm";

type ReportType =
  | "taxon"
  | "acquisition"
  | "department_concise"
  | "department_extensive"
  | "sender_reference"
  | "special_collection"
  | "sender"
  | "species_list"
  | "label"
  | "seed"
  | "department_list"
  | "sql";

export default function ReportsPage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<ReportType>("taxon");

  const reportOptions: { id: ReportType; label: string }[] = [
    { id: "taxon", label: t("reports.taxonTitle") },
    { id: "acquisition", label: t("reports.acquisitionTitle") },
    { id: "department_concise", label: t("reports.conciseDeptTitle") },
    { id: "department_extensive", label: t("reports.extensiveDeptTitle") },
    { id: "sender_reference", label: t("reports.senderRefTitle") },
    { id: "special_collection", label: t("reports.specialCollectionTitle") },
    { id: "sender", label: t("reports.senderTitle") },
    { id: "species_list", label: t("reports.speciesListTitle") },
    { id: "label", label: t("reports.labelTitle") },
    { id: "sql", label: t("reports.freeSqlTitle") },
    { id: "seed", label: t("reports.seedTitle") },
    { id: "department_list", label: t("reports.deptListTitle") },
  ];

  const renderActiveReport = () => {
    switch (activeTab) {
      case "taxon":
        return <TaxonReportForm />;
      case "acquisition":
        return <AcquisitionReportForm />;
      case "special_collection":
        return <SpecialCollectionReportForm />;
      case "species_list":
        return <CompilationReportForm />;
      case "department_concise":
        return <SuppeaOsastoReportForm />;
      case "department_extensive":
        return <LaajaOsastoReportForm />;
      case "sender_reference":
        return <LahettajaViiteReportForm />;
      case "sender":
        return <LahettajaReportForm />;
      case "label":
        return <LappuReportForm />;
      case "seed":
        return <SiemenReportForm />;
      case "department_list":
        return <OsastoListausReportForm />;
      case "sql":
        return <SqlReportForm />;
      default:
        return null;
    }
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">{t("reports.title")}</h1>
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {/* Left Side: Report Selector Sidebar */}
        <div className="w-full md:w-56 flex-shrink-0">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <h2 className="text-sm font-semibold text-gray-700 mb-3">{t("reports.selectReport")}</h2>
            <div className="flex flex-col gap-1.5">
              {reportOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setActiveTab(option.id)}
                  className={`w-full py-1.5 px-3 text-sm text-left border rounded transition-all
                    ${activeTab === option.id
                      ? "bg-[var(--accent)] text-white border-[var(--accent)] font-medium"
                      : "bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100"
                    }
                  `}
                >
                  {option.label}
                </button>
              ))}
              
              <div className="mt-4 pt-4 border-t border-gray-200">
                <button
                  onClick={() => window.history.back()}
                  className="w-full py-1.5 px-3 text-sm text-center border border-gray-300 rounded text-gray-700 bg-white hover:bg-gray-50 transition-all"
                >
                  {t("common.return")}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side: Active Report Form (which will have its own 2-column layout) */}
        <div className="flex-1 min-w-0">
          <div className="bg-gray-100 rounded-lg shadow-inner border border-gray-300 overflow-hidden min-h-[650px]">
            <div className="p-4 h-full">
              {renderActiveReport()}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
