"use client";

import { useState, useCallback, useEffect } from "react";
import { FileText, Download, Printer } from "lucide-react";
import { generateCompilationReport } from "@/lib/api/reports";
import AutocompleteSearch from "@/components/ui/AutocompleteSearch";
import { getTaksonit } from "@/lib/api/taxa";
import { apiFetch } from "@/lib/api/client";
import { useLanguage } from "@/contexts/LanguageContext";

export default function CompilationReportForm() {
  const { t } = useLanguage();
  const [taxon, setTaxon] = useState("");
  const [status, setStatus] = useState("Any");
  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);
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
    e.preventDefault();
    setLoading(true);
    setReportResult(null);
    try {
      const response = await generateCompilationReport({ taxon, status });
      setReportResult(response.report);
    } catch {
      setReportResult(t("common.error"));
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

  return (
    <form onSubmit={handleGenerate} className="space-y-6">
      {/* Search Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label
            className="block text-sm font-medium mb-1.5"
            style={{ color: "var(--foreground)" }}
          >
            {t("reports.fields.taxonScientificName")}
          </label>
          <AutocompleteSearch
            value={taxon}
            onChange={setTaxon}
            placeholder={t("reports.placeholders.searchTaxon")}
            fetchSuggestions={fetchTaxonSuggestions}
          />
          <p className="mt-1 text-xs" style={{ color: "var(--muted)" }}>
            {t("reports.placeholders.leaveEmptyTaxa")}
          </p>
        </div>
        <div>
          <label
            className="block text-sm font-medium mb-1.5"
            style={{ color: "var(--foreground)" }}
          >
            {t("reports.fields.status")}
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{
              width: "100%",
              padding: "0.375rem 0.625rem",
              fontSize: "0.875rem",
              border: "1px solid var(--border)",
              borderRadius: "0.375rem",
              backgroundColor: "var(--surface, #fff)",
              color: "var(--foreground)",
            }}
          >
            <option value="Any">{t("common.any")}</option>
            {statusList.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Action Buttons */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.75rem",
          paddingTop: "0.75rem",
          borderTop: "1px solid var(--border)",
        }}
      >
        <button
          type="submit"
          disabled={loading}
          className="btn-primary"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.5rem 1.25rem",
            fontSize: "0.875rem",
            opacity: loading ? 0.6 : 1,
          }}
        >
          <FileText size={16} />
          {loading ? t("common.generating") : t("common.generate")}
        </button>

        {reportResult && (
          <>
            <button
              type="button"
              onClick={handleDownload}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.5rem 1rem",
                fontSize: "0.875rem",
                border: "1px solid var(--border)",
                borderRadius: "0.375rem",
                backgroundColor: "var(--surface, #fff)",
                color: "var(--foreground)",
                cursor: "pointer",
              }}
            >
              <Download size={16} />
              {t("common.saveToFile")}
            </button>
            <button
              type="button"
              onClick={handlePrint}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                padding: "0.5rem 1rem",
                fontSize: "0.875rem",
                border: "1px solid var(--border)",
                borderRadius: "0.375rem",
                backgroundColor: "var(--surface, #fff)",
                color: "var(--foreground)",
                cursor: "pointer",
              }}
            >
              <Printer size={16} />
              {t("common.print")}
            </button>
          </>
        )}
      </div>

      {/* Report Output */}
      {reportResult && (
        <div
          style={{
            marginTop: "1.5rem",
            padding: "1.5rem",
            backgroundColor: "var(--surface, #f9fafb)",
            border: "1px solid var(--border)",
            borderRadius: "0.5rem",
            fontFamily: "monospace",
            fontSize: "0.8125rem",
            whiteSpace: "pre-wrap",
            maxHeight: "500px",
            overflowY: "auto",
            lineHeight: 1.6,
          }}
        >
          {reportResult}
        </div>
      )}
    </form>
  );
}
