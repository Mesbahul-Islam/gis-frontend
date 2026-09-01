"use client";

import { useState, useEffect } from "react";
import { FileText, Download, Printer } from "lucide-react";
import { apiFetch } from "@/lib/api/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { SqlReportResponse } from "@/lib/reports/types";
import { formatSqlReport, sqlReportToCsv } from "@/lib/reports/formatters";

interface PrebuiltQuery {
  lista_haku_id?: number;
  selite?: string;
  kuvaus?: string;
  haku?: string;
  sql?: string;
  id?: number;
  name?: string;
}

export default function SqlReportForm() {
  const { t } = useLanguage();
  const [queryMode, setQueryMode] = useState<"free" | "prebuilt">("free");
  const [query, setQuery] = useState("SELECT * FROM hankintatiedot LIMIT 10;");
  const [prebuiltQueries, setPrebuiltQueries] = useState<PrebuiltQuery[]>([]);
  const [selectedPrebuiltQuery, setSelectedPrebuiltQuery] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);
  const [reportData, setReportData] = useState<SqlReportResponse | null>(null);

  useEffect(() => {
    async function fetchPrebuilt() {
      try {
        const data = await apiFetch<any>("/raportit/lista_haku");
        const items = Array.isArray(data) ? data : data.items || [];
        setPrebuiltQueries(items);
      } catch (error) {
        console.error("Failed to fetch prebuilt queries", error);
      }
    }
    fetchPrebuilt();
  }, []);

  const handleGenerate = async (e: React.FormEvent) => {
    if (e && e.preventDefault) e.preventDefault();
    const activeQuery = queryMode === "free" ? query : selectedPrebuiltQuery;
    if (!activeQuery.trim()) return;
    
    setLoading(true);
    setReportResult(null);
    try {
      const data = await apiFetch<SqlReportResponse>("/raportit/sql", {
        method: "POST",
        body: { query: activeQuery }
      });
      setReportResult(formatSqlReport(data.columns, data.rows));
      setReportData(data);
    } catch (error) {
      console.error(error);
      setReportResult(t("common.error") || "Error executing SQL");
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
    a.download = "sql_report.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    if (!reportData) return;
    const csv = sqlReportToCsv(reportData.columns, reportData.rows);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sql_report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!reportResult) return;
    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.write(
        `<html><head><title>${t("reports.freeSqlTitle")}</title><style>body{font-family:monospace;white-space:pre-wrap;font-size:12px;padding:2rem;}</style></head><body>${reportResult}</body></html>`
      );
      printWin.document.close();
      printWin.print();
    }
  };

  const isGenerateDisabled = loading || (queryMode === "free" ? !query.trim() : !selectedPrebuiltQuery);

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto h-full">
      {/* Top Section: Form Controls */}
      <div className="card p-6">
        <h2 className="text-xl font-bold mb-4">{t("reports.freeSqlTitle")}</h2>

        <div className="flex flex-col gap-6 mb-6">
          {/* Query Source Mode Selection */}
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-700">
              {t("reports.fields.selectSource")}
            </label>
            <div className="flex flex-wrap items-center gap-6 p-3 bg-gray-50/80 rounded border border-gray-200">
              <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer font-medium">
                <input
                  type="radio"
                  name="queryMode"
                  value="prebuilt"
                  checked={queryMode === "prebuilt"}
                  onChange={() => setQueryMode("prebuilt")}
                  className="w-4 h-4 text-[var(--accent)] focus:ring-[var(--accent)]"
                />
                {t("reports.fields.prebuiltQueries")}
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-800 cursor-pointer font-medium">
                <input
                  type="radio"
                  name="queryMode"
                  value="free"
                  checked={queryMode === "free"}
                  onChange={() => setQueryMode("free")}
                  className="w-4 h-4 text-[var(--accent)] focus:ring-[var(--accent)]"
                />
                {t("reports.fields.freeSqlQuery")}
              </label>
            </div>
          </div>

          {/* Active Query Input */}
          {queryMode === "prebuilt" ? (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-700">
                {t("reports.fields.selectPrebuiltQuery")}
              </label>
              <select
                value={selectedPrebuiltQuery}
                onChange={(e) => {
                  setSelectedPrebuiltQuery(e.target.value);
                }}
                className="w-full p-2.5 text-sm border rounded bg-white text-gray-800 focus:ring-2 focus:ring-[var(--accent)] outline-none"
                style={{ borderColor: "var(--border)", color: "var(--foreground)" }}
              >
                <option value="">{t("reports.fields.selectQueryPlaceholder")}</option>
                {prebuiltQueries.map((pq, i) => {
                  const label = pq.selite || pq.kuvaus || pq.name || `Haku ${pq.lista_haku_id || i}`;
                  const val = pq.haku || pq.sql || "";
                  return (
                    <option key={pq.lista_haku_id || i} value={val}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>
          ) : (
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-gray-700">
                {t("reports.fields.enterSqlQueryText")}
              </label>
              <textarea
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                }}
                placeholder="SELECT * FROM table_name LIMIT 10;"
                rows={5}
                className="w-full p-3 font-mono text-sm border rounded bg-white text-gray-800 focus:ring-2 focus:ring-[var(--accent)] outline-none"
                style={{ borderColor: "var(--border)", color: "var(--foreground)", resize: "vertical" }}
              />
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={handleGenerate} disabled={isGenerateDisabled} className="btn-primary">
            <FileText size={16} />
            {t("reports.buttons.generateSqlReport")}
          </button>
          
          <button type="button" onClick={handlePrint} disabled={!reportResult} className="btn-secondary">
            <Printer size={16} />
            {t("common.print")}
          </button>
          
          <button type="button" onClick={handleDownload} disabled={!reportResult} className="btn-secondary">
            <Download size={16} />
            {t("reports.buttons.saveReportToTextFile")}
          </button>

          <button type="button" onClick={handleDownloadCsv} disabled={!reportData} className="btn-secondary">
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
