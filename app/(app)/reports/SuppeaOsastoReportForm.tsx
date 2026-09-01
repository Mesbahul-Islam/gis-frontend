"use client";

import { useState, useEffect, useCallback } from "react";
import { FileText, Download, Printer } from "lucide-react";
import AutocompleteSearch from "@/components/ui/AutocompleteSearch";
import { apiFetch } from "@/lib/api/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { ReportResponse, ReportItem } from "@/lib/reports/types";
import { formatStandardReport, standardReportToCsv } from "@/lib/reports/formatters";

export default function SuppeaOsastoReportForm() {
  const { t } = useLanguage();
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("Any");
  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);
  const [reportData, setReportData] = useState<ReportItem[] | null>(null);
  const [statusList, setStatusList] = useState<string[]>(["Any"]);

  useEffect(() => {
    async function loadStatuses() {
      try {
        const data = await apiFetch<{ items: { nimi?: string; NIMI?: string }[] }>("/lista_status/?page_size=200");
        const names = data.items.map((s) => s.NIMI || s.nimi).filter((n): n is string => !!n);
        setStatusList(["Any", ...names]);
      } catch {
        setStatusList(["Any", "Active", "Deceased", "Transferred", "Unknown"]);
      }
    }
    loadStatuses();
  }, []);

  const fetchDepartmentSuggestions = useCallback(async (query: string) => {
    if (query.length < 1) return [];
    const data = await apiFetch<{ items: { NIMI?: string; osaston_nimi?: string }[] }>(`/lista_osasto/?search=${encodeURIComponent(query)}&page=1&page_size=15`);
    return data.items.map((o) => o.NIMI || o.osaston_nimi).filter((n): n is string => !!n);
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    if (e && e.preventDefault) e.preventDefault();
    setLoading(true);
    setReportResult(null);
    setReportData(null);

    try {
      const params = new URLSearchParams();
      if (department) params.append("department", department);
      if (status && status !== "Any") params.append("status", status);

      const data = await apiFetch<ReportResponse>(`/raportit/suppea_osasto?${params.toString()}`);
      setReportData(data.items || []);

      const filters = {
        department: department || undefined,
        status: status !== "Any" ? status : undefined
      };

      const formatted = formatStandardReport("SUPPEA OSASTORAPORTTI / CONCISE DEPARTMENT REPORT", data.items || [], filters);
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
    a.download = "concise_department_report.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    if (!reportData) return;
    const csv = standardReportToCsv(reportData);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "concise_department_report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!reportResult) return;
    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.write(
        `<html><head><title>${t("reports.conciseDeptTitle")}</title><style>body{font-family:monospace;white-space:pre-wrap;font-size:12px;padding:2rem;}</style></head><body>${reportResult}</body></html>`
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
        <h2 className="text-xl font-bold mb-4">{t("reports.conciseDeptTitle")}</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-700">{t("reports.fields.department")}</label>
            <AutocompleteSearch
              value={department}
              onChange={setDepartment}
              placeholder={t("reports.placeholders.searchDepartment")}
              fetchSuggestions={fetchDepartmentSuggestions}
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
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={handleGenerate} disabled={loading} className="btn-primary">
            <FileText size={16} />
            {t("reports.buttons.generateConciseDept")}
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
