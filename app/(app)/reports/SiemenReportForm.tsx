"use client";

import { useState, useCallback } from "react";
import { FileText, Download, Printer } from "lucide-react";
import AutocompleteSearch from "@/components/ui/AutocompleteSearch";
import { getTaksonit } from "@/lib/api/taxa";
import { apiFetch } from "@/lib/api/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { ReportResponse, ReportItem } from "@/lib/reports/types";
import { formatStandardReport, standardReportToCsv } from "@/lib/reports/formatters";

export default function SiemenReportForm() {
  const { t } = useLanguage();
  const [taxon, setTaxon] = useState("");
  const [acquisitionNumber, setAcquisitionNumber] = useState("");
  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);
  const [reportData, setReportData] = useState<ReportItem[]>([]);

  const fetchTaxonSuggestions = useCallback(async (query: string) => {
    if (query.length < 2) return [];
    const data = await getTaksonit(1, 15, query);
    return data.items.map((t) => t.tieteellinen_nimi).filter((name): name is string => !!name);
  }, []);

  const fetchAcquisitionSuggestions = useCallback(async (query: string) => {
    if (query.length < 1) return [];
    const data = await apiFetch<{ items: { hankintanumero?: string }[] }>(`/hankintatiedot/?search=${encodeURIComponent(query)}&page=1&page_size=15`);
    const results = data.items.map((h) => h.hankintanumero).filter((n): n is string => !!n);
    return [...new Set(results)];
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    if (e && e.preventDefault) e.preventDefault();
    setLoading(true);
    setReportResult(null);
    try {
      const params = new URLSearchParams();
      if (taxon) params.append("taxon", taxon);
      if (acquisitionNumber) params.append("acquisition_number", acquisitionNumber);
      
      const data = await apiFetch<ReportResponse>(`/raportit/siemen?${params.toString()}`);
      setReportData(data.items || []);
      
      const filters: Record<string, string | undefined> = {};
      if (taxon) filters["Taxon"] = taxon;
      if (acquisitionNumber) filters["Acquisition"] = acquisitionNumber;
      
      const formatted = formatStandardReport("SIEMENRAPORTTI / SEED REPORT", data.items || [], filters);
      setReportResult(formatted);
    } catch (err) {
      console.error(err);
      setReportResult(t("reports.errors.fetchFailed") || "Error generating report");
      setReportData([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadCsv = () => {
    if (!reportData || reportData.length === 0) return;
    const csv = standardReportToCsv(reportData);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "seed_report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownload = () => {
    if (!reportResult) return;
    const blob = new Blob([reportResult], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "seed_report.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!reportResult) return;
    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.write(
        `<html><head><title>${t("reports.seedTitle")}</title><style>body{font-family:monospace;white-space:pre-wrap;font-size:12px;padding:2rem;}</style></head><body>${reportResult}</body></html>`
      );
      printWin.document.close();
      printWin.print();
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto h-full">
      {/* Top Section: Form Controls */}
      <div className="card p-6">
        <h2 className="text-xl font-bold mb-4">{t("reports.seedTitle")}</h2>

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

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-700">{t("reports.fields.acquisitionNumber")}</label>
            <AutocompleteSearch
              value={acquisitionNumber}
              onChange={setAcquisitionNumber}
              placeholder={t("reports.placeholders.searchAcquisition")}
              fetchSuggestions={fetchAcquisitionSuggestions}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={handleGenerate} disabled={loading} className="btn-primary">
            <FileText size={16} />
            {t("reports.buttons.generateSeedReport")}
          </button>
          
          <button type="button" onClick={handlePrint} disabled={!reportResult} className="btn-secondary">
            <Printer size={16} />
            {t("common.print")}
          </button>
          
          <button type="button" onClick={handleDownload} disabled={!reportResult} className="btn-secondary">
            <Download size={16} />
            {t("reports.buttons.saveReportToTextFile")}
          </button>
          
          <button type="button" onClick={handleDownloadCsv} disabled={!reportData || reportData.length === 0} className="btn-secondary">
            <Download size={16} />
            CSV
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
