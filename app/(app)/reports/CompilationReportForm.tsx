"use client";

import { useState, useCallback, useEffect } from "react";
import { FileText, Download, Printer } from "lucide-react";
import AutocompleteSearch from "@/components/ui/AutocompleteSearch";
import { getTaksonit } from "@/lib/api/taxa";
import { apiFetch } from "@/lib/api/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { ReportResponse, ReportItem } from "@/lib/reports/types";
import { formatStandardReport, standardReportToCsv } from "@/lib/reports/formatters";

export default function CompilationReportForm() {
  const { t } = useLanguage();
  const [taxon, setTaxon] = useState("");
  const [status, setStatus] = useState("Any");
  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);
  const [reportData, setReportData] = useState<ReportItem[]>([]);
  const [statusList, setStatusList] = useState<string[]>([]);

  // Fetch status list from the database
  useEffect(() => {
    async function loadStatuses() {
      try {
        const data = await apiFetch<{ items: { nimi?: string }[] }>(
          "/lista_status/?page_size=200"
        );
        const names = data.items
          .map((s) => s.nimi)
          .filter((n): n is string => !!n);
        setStatusList(names);
      } catch {
        // Fall back to a basic list
        setStatusList(["Active", "Deceased", "Transferred", "Unknown"]);
      }
    }
    loadStatuses();
  }, []);

  const fetchTaxonSuggestions = useCallback(async (query: string) => {
    if (query.length < 2) return [];
    const data = await getTaksonit(1, 15, query);
    return data.items
      .map((t) => t.tieteellinen_nimi)
      .filter((name): name is string => !!name);
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    if (e && e.preventDefault) e.preventDefault();
    setLoading(true);
    setReportResult(null);
    try {
      const params = new URLSearchParams();
      if (taxon) params.append("taxon", taxon);
      if (status && status !== "Any") params.append("status", status);
      
      const data = await apiFetch<ReportResponse>(`/raportit/kokooma?${params.toString()}`);
      setReportData(data.items || []);
      
      const filters: Record<string, string | undefined> = {};
      if (taxon) filters["Taxon"] = taxon;
      if (status && status !== "Any") filters["Status"] = status;
      
      const formatted = formatStandardReport("KOKOOMERAPORTTI / COMPILATION REPORT", data.items || [], filters);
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
    a.download = "compilation_report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownload = () => {
    if (!reportResult) return;
    const blob = new Blob([reportResult], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "compilation_report.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!reportResult) return;
    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.write(
        `<html><head><title>${t("reports.speciesListTitle")}</title><style>body{font-family:monospace;white-space:pre-wrap;font-size:12px;padding:2rem;}</style></head><body>${reportResult}</body></html>`
      );
      printWin.document.close();
      printWin.print();
    }
  };

  const [sortBy, setSortBy] = useState("scientific_name");

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto h-full">
      {/* Top Section: Form Controls */}
      <div className="card p-6">
        <h2 className="text-xl font-bold mb-4">{t("reports.speciesListTitle")}</h2>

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
            <label className="text-sm font-semibold text-gray-700">{t("reports.fields.status")}</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full p-2 border rounded bg-white text-sm focus:ring-2 focus:ring-[var(--accent)] outline-none"
              style={{ borderColor: "var(--border)", color: "var(--foreground)" }}
            >
              <option value="Any">{t("common.any")}</option>
              {statusList.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-6 border border-gray-200 rounded p-4 bg-gray-50/50 w-fit">
          <span className="text-sm font-medium text-gray-700 mr-4">{t("reports.fields.sortBy")}:</span>
          <div className="flex items-center gap-4 mt-2">
            <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
              <input type="radio" name="sortBy" value="scientific_name" checked={sortBy === "scientific_name"} onChange={(e) => setSortBy(e.target.value)} className="w-4 h-4 text-[var(--accent)] focus:ring-[var(--accent)]" />
              {t("reports.sort.scientificName")}
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
              <input type="radio" name="sortBy" value="acquisition_number" checked={sortBy === "acquisition_number"} onChange={(e) => setSortBy(e.target.value)} className="w-4 h-4 text-[var(--accent)] focus:ring-[var(--accent)]" />
              {t("reports.sort.acquisitionNumber")}
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
              <input type="radio" name="sortBy" value="family" checked={sortBy === "family"} onChange={(e) => setSortBy(e.target.value)} className="w-4 h-4 text-[var(--accent)] focus:ring-[var(--accent)]" />
              {t("reports.sort.family")}
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer">
              <input type="radio" name="sortBy" value="department" checked={sortBy === "department"} onChange={(e) => setSortBy(e.target.value)} className="w-4 h-4 text-[var(--accent)] focus:ring-[var(--accent)]" />
              {t("reports.sort.department")}
            </label>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={handleGenerate} disabled={loading} className="btn-primary">
            <FileText size={16} />
            {t("reports.buttons.generateSpeciesList")}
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
