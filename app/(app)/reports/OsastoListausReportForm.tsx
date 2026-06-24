"use client";

import { useState } from "react";
import { FileText, Download, Printer } from "lucide-react";
import { generateOsastoListausReport } from "@/lib/api/reports";
import { useLanguage } from "@/contexts/LanguageContext";

export default function OsastoListausReportForm() {
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setReportResult(null);
    try {
      const response = await generateOsastoListausReport();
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
    a.download = "department_list.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!reportResult) return;
    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.write(
        `<html><head><title>${t("reports.deptListTitle")}</title><style>body{font-family:monospace;white-space:pre-wrap;font-size:12px;padding:2rem;}</style></head><body>${reportResult}</body></html>`
      );
      printWin.document.close();
      printWin.print();
    }
  };

  return (
    <form onSubmit={handleGenerate} className="space-y-6">
      <div className="flex flex-col items-center justify-center p-8 text-center bg-gray-50 border border-gray-200 rounded-lg">
        <h3 className="text-lg font-medium text-gray-900 mb-2">{t("reports.deptListTitle")}</h3>
        <p className="text-sm text-gray-500 mb-6">
          This will generate a comprehensive list of all departments.
        </p>
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0.75rem" }}>
          <button type="submit" disabled={loading} className="btn-primary" style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 1.25rem", fontSize: "0.875rem", opacity: loading ? 0.6 : 1 }}>
            <FileText size={16} />
            {loading ? t("common.generating") : t("common.generate")}
          </button>

          {reportResult && (
            <>
              <button type="button" onClick={handleDownload} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 1rem", fontSize: "0.875rem", border: "1px solid var(--border)", borderRadius: "0.375rem", backgroundColor: "var(--surface, #fff)", color: "var(--foreground)", cursor: "pointer" }}>
                <Download size={16} />
                {t("common.saveToFile")}
              </button>
              <button type="button" onClick={handlePrint} style={{ display: "flex", alignItems: "center", gap: "0.5rem", padding: "0.5rem 1rem", fontSize: "0.875rem", border: "1px solid var(--border)", borderRadius: "0.375rem", backgroundColor: "var(--surface, #fff)", color: "var(--foreground)", cursor: "pointer" }}>
                <Printer size={16} />
                {t("common.print")}
              </button>
            </>
          )}
        </div>
      </div>

      {reportResult && (
        <div style={{ marginTop: "1.5rem", padding: "1.5rem", backgroundColor: "var(--surface, #f9fafb)", border: "1px solid var(--border)", borderRadius: "0.5rem", fontFamily: "monospace", fontSize: "0.8125rem", whiteSpace: "pre-wrap", maxHeight: "500px", overflowY: "auto", lineHeight: 1.6 }}>
          {reportResult}
        </div>
      )}
    </form>
  );
}
