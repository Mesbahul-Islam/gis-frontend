"use client";

import { useState } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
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
import PlaceholderReportForm from "./PlaceholderReportForm";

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
  | "department_list";

export default function ReportsPage() {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<ReportType>("taxon");

  const reportOptions: { id: ReportType | "sql"; label: string; disabled?: boolean }[] = [
    { id: "taxon", label: t("reports.taxonTitle") },
    { id: "acquisition", label: t("reports.acquisitionTitle") },
    { id: "department_concise", label: t("reports.conciseDeptTitle") },
    { id: "department_extensive", label: t("reports.extensiveDeptTitle") },
    { id: "sender_reference", label: t("reports.senderRefTitle") },
    { id: "special_collection", label: t("reports.specialCollectionTitle") },
    { id: "sender", label: t("reports.senderTitle") },
    { id: "species_list", label: t("reports.speciesListTitle") },
    { id: "label", label: t("reports.labelTitle") },
    { id: "sql", label: t("reports.freeSqlTitle"), disabled: true },
    { id: "seed", label: t("reports.seedTitle") },
    { id: "department_list", label: t("reports.deptListTitle") },
  ];

  const renderActiveReport = () => {
    switch (activeTab) {
      case "taxon":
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
      default:
        return <PlaceholderReportForm title="Select a report" />;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-gray-900">{t("reports.title")}</h1>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Left Side: Active Report Form */}
        <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden min-h-[600px]">
          <div className="p-6">
            {renderActiveReport()}
          </div>
        </div>

        {/* Right Side: Report Selector */}
        <div className="w-full md:w-64 flex-shrink-0">
          <h2 className="text-sm font-medium text-gray-700 mb-4">{t("reports.selectReport")}</h2>
          <div className="flex flex-col gap-2">
            {reportOptions.map((option) => (
              <button
                key={option.id}
                disabled={option.disabled}
                onClick={() => {
                  if (!option.disabled) {
                    setActiveTab(option.id as ReportType);
                  }
                }}
                style={{
                  background: "linear-gradient(to bottom, #ffffff 0%, #e5e7eb 100%)",
                }}
                className={`w-full py-2 px-4 text-sm text-center border border-gray-300 rounded shadow-sm transition-all
                  ${option.disabled 
                    ? "opacity-50 cursor-not-allowed bg-gray-100" 
                    : activeTab === option.id
                      ? "ring-2 ring-[var(--accent)] ring-offset-1 border-[var(--accent)] font-medium text-gray-900"
                      : "text-gray-700 hover:bg-gray-50 active:bg-gray-200"
                  }
                `}
              >
                {option.label}
              </button>
            ))}
            
            <div className="mt-8">
              <button
                onClick={() => window.history.back()}
                style={{
                  background: "linear-gradient(to bottom, #ffffff 0%, #e5e7eb 100%)",
                }}
                className="w-full py-2 px-4 text-sm text-center border border-gray-300 rounded shadow-sm text-gray-700 hover:bg-gray-50 active:bg-gray-200 transition-all"
              >
                {t("common.return")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
