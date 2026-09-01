"use client";

import { useState, useCallback } from "react";
import { FileText, Download, Printer } from "lucide-react";
import AutocompleteSearch from "@/components/ui/AutocompleteSearch";
import { useLanguage } from "@/contexts/LanguageContext";
import { getTaksonit } from "@/lib/api/taxa";
import { apiFetch } from "@/lib/api/client";
import { formatLappuReport } from "@/lib/reports/formatters";

export default function LappuReportForm() {
  const { t } = useLanguage();
  const [taxon, setTaxon] = useState("");
  const [showOldLabel, setShowOldLabel] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);
  const [reportData, setReportData] = useState<any>(null);

  const fetchTaxonSuggestions = useCallback(async (query: string) => {
    if (query.length < 2) return [];
    const data = await getTaksonit(1, 15, query);
    return data.items.map((t) => t.tieteellinen_nimi).filter((name): name is string => !!name);
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!taxon.trim()) return;
    setLoading(true);
    setReportResult(null);
    try {
      const params = new URLSearchParams();
      params.append("taxon", taxon);
      const data = await apiFetch<any>(`/raportit/lappu?${params.toString()}`);
      setReportResult(formatLappuReport(data.items));
      setReportData(data);
    } catch (error) {
      console.error(error);
      setReportResult(t("common.error") || "Error fetching report");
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
    a.download = "label_report.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!reportResult) return;
    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.write(
        `<html><head><title>${t("reports.labelTitle")}</title><style>body{font-family:monospace;white-space:pre-wrap;font-size:12px;padding:2rem;}</style></head><body>${reportResult}</body></html>`
      );
      printWin.document.close();
      printWin.print();
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto h-full">
      {/* Top Section: Form Controls */}
      <div className="card p-6">
        <h2 className="text-xl font-bold mb-4">{t("reports.labelTitle")}</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-700">{t("reports.fields.taxonScientificName")}</label>
            <AutocompleteSearch
              value={taxon}
              onChange={setTaxon}
              placeholder={t("reports.placeholders.searchTaxon")}
              fetchSuggestions={fetchTaxonSuggestions}
            />
          </div>
        </div>

        <div className="mb-6 flex items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
            <input 
              type="checkbox" 
              checked={showOldLabel} 
              onChange={(e) => setShowOldLabel(e.target.checked)} 
              className="w-4 h-4 rounded border-gray-300 text-[var(--accent)] focus:ring-[var(--accent)]" 
            />
            {t("reports.fields.showOldLabel")}
          </label>
        </div>

        <div className="flex flex-wrap gap-3 mb-6">
          <button type="button" onClick={() => setReportResult("Hae lappu action called")} className="btn-primary">
            {t("reports.buttons.fetchLabel")}
          </button>
          <button type="button" onClick={handleGenerate} disabled={loading} className="btn-primary">
            <FileText size={16} />
            {t("reports.buttons.generateLabel")}
          </button>
          <button type="button" onClick={() => alert("Talleta lappu ei toteutettu vielä")} className="btn-secondary">
            {t("reports.buttons.saveLabel")}
          </button>
          <button type="button" onClick={() => alert("Poista lappu ei toteutettu vielä")} className="btn-destructive">
            {t("reports.buttons.deleteLabel")}
          </button>
        </div>

        <div className="flex flex-wrap gap-3 pt-6 border-t border-gray-200">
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
