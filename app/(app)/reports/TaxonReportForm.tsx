"use client";

import { useState, useCallback } from "react";
import { FileText, Download, Printer } from "lucide-react";
import AutocompleteSearch from "@/components/ui/AutocompleteSearch";
import { getTaksonit } from "@/lib/api/taxa";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiFetch } from "@/lib/api/client";
import { TaxonReportResponse } from "@/lib/reports/types";
import { formatTaxonReport } from "@/lib/reports/formatters";

export default function TaxonReportForm() {
  const { t } = useLanguage();
  const [taxon, setTaxon] = useState("");
  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);

  const [options, setOptions] = useState({
    authorInfo: false,
    foreignNames: false,
    synonyms: false,
    distributionData: false,
    habitatData: false,
    plannedHabitat: false,
    environmentIndicator: false,
    usagePurpose: false,
    plantProperties: false,
    cultivationData: false,
    agreements: false,
    sampleData: false,
    labelData: false,
  });

  const fetchTaxonSuggestions = useCallback(async (query: string) => {
    if (query.length < 2) return [];
    const data = await getTaksonit(1, 15, query);
    return data.items
      .map((t) => t.tieteellinen_nimi)
      .filter((name): name is string => !!name);
  }, []);

  const handleToggleAll = (checked: boolean) => {
    const newState = {
      authorInfo: checked,
      foreignNames: checked,
      synonyms: checked,
      distributionData: checked,
      habitatData: checked,
      plannedHabitat: checked,
      environmentIndicator: checked,
      usagePurpose: checked,
      plantProperties: checked,
      cultivationData: checked,
      agreements: checked,
      sampleData: checked,
      labelData: checked,
    };
    setOptions(newState);
  };

  const handleCheckboxChange = (key: keyof typeof options) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    if (e && e.preventDefault) e.preventDefault();
    setLoading(true);
    setReportResult(null);

    try {
      const params = new URLSearchParams();
      if (taxon) params.append("taxon", taxon);
      
      Object.entries(options).forEach(([key, value]) => {
        if (value) params.append(key, "true");
      });

      const data = await apiFetch<TaxonReportResponse>(`/raportit/taksoni?${params.toString()}`);
      
      const filters = {
        taxon: taxon || undefined,
        ...options
      };

      const formatted = formatTaxonReport(data.items || [], filters);
      setReportResult(formatted);
    } catch (err) {
      console.error("Failed to generate report:", err);
      setReportResult(t("reports.errors.generateFailed") || "Error generating report.");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = () => {
    if (!reportResult) return;
    const blob = new Blob([reportResult], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "taxon_report.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!reportResult) return;
    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.write(
        `<html><head><title>${t("reports.taxonTitle")}</title><style>body{font-family:monospace;white-space:pre-wrap;font-size:12px;padding:2rem;}</style></head><body>${reportResult}</body></html>`
      );
      printWin.document.close();
      printWin.print();
    }
  };

  const isAllChecked = Object.values(options).every(Boolean);

  const mainFields: { id: keyof typeof options; label: string }[] = [
    { id: "authorInfo", label: t("reports.fields.authorInfo") },
    { id: "foreignNames", label: t("reports.fields.foreignNames") },
    { id: "synonyms", label: t("reports.fields.synonyms") },
    { id: "distributionData", label: t("reports.fields.distributionData") },
    { id: "habitatData", label: t("reports.fields.habitatData") },
    { id: "plannedHabitat", label: t("reports.fields.plannedHabitat") },
    { id: "environmentIndicator", label: t("reports.fields.environmentIndicator") },
    { id: "usagePurpose", label: t("reports.fields.usagePurpose") },
    { id: "plantProperties", label: t("reports.fields.plantProperties") },
    { id: "cultivationData", label: t("reports.fields.cultivationData") },
    { id: "agreements", label: t("reports.fields.agreements") },
    { id: "sampleData", label: t("reports.fields.sampleData") },
    { id: "labelData", label: t("reports.fields.labelData") },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto h-full">
      {/* Top Section: Form Controls */}
      <div className="card p-6">
        <h2 className="text-xl font-bold mb-4">{t("reports.taxonTitle")}</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-700">
              {t("reports.fields.taxonScientificName")}
            </label>
            <AutocompleteSearch
              value={taxon}
              onChange={setTaxon}
              placeholder={t("reports.placeholders.searchTaxon")}
              fetchSuggestions={fetchTaxonSuggestions}
            />
          </div>
        </div>

        <div className="mt-4 flex justify-start">
          <label className="flex items-center text-sm font-medium text-gray-800 cursor-pointer text-nowrap gap-2 py-5">
            <input
              type="checkbox"
              checked={isAllChecked}
              onChange={(e) => handleToggleAll(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-[var(--accent)] focus:ring-[var(--accent)]"
            />
            <span>{t("common.selectAll")}</span>
          </label>
        </div>
        
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">{t("reports.fields.options")}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-3">
            {mainFields.map((field) => (
              <label
                key={field.id}
                className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={options[field.id as keyof typeof options]}
                  onChange={() => handleCheckboxChange(field.id as keyof typeof options)}
                  className="mt-0.5 w-4 h-4 rounded border-gray-300"
                />
                <span className="text-sm text-gray-800">
                  {field.label}
                </span>
              </label>
            ))}
          </div>

        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={handleGenerate} disabled={loading} className="btn-primary">
            <FileText size={16} />
            {t("reports.buttons.generateTaxon")}
          </button>

          <button type="button" onClick={handlePrint} disabled={!reportResult} className="btn-secondary">
            <Printer size={16} />
            {t("common.print")}
          </button>

          <button type="button" onClick={handleDownload} disabled={!reportResult} className="btn-secondary">
            <Download size={16} />
            {t("reports.buttons.saveReportToTextFile")}
          </button>
        </div>
      </div>

      {/* Bottom Section: Report Output */}
      <div className="card p-0 flex flex-col min-h-[500px] overflow-hidden">
        <div className="px-4 py-3 bg-gray-100 border-b border-gray-200 text-sm font-semibold text-gray-700">
          {t("reports.reportOutput")}
        </div>
        <div className="p-4 flex-1 overflow-auto bg-white">
          <pre className="font-mono text-[13px] leading-snug whitespace-pre-wrap text-gray-900">
            {reportResult || (loading ? t("common.generating") : "")}
          </pre>
        </div>
      </div>
    </div>
  );
}
