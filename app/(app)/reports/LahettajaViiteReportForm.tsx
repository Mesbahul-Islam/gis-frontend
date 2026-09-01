"use client";

import { useState } from "react";
import { FileText, Download, Printer } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiFetch } from "@/lib/api/client";
import { SenderListItem, ReferenceListItem } from "@/lib/reports/types";
import { formatSenderList, formatReferenceList } from "@/lib/reports/formatters";

export default function LahettajaViiteReportForm() {
  const { t } = useLanguage();
  const [listType, setListType] = useState<"sender" | "reference">("sender");
  const [extensive, setExtensive] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);
  const [reportData, setReportData] = useState<{items: SenderListItem[]} | {items: ReferenceListItem[]} | null>(null);

  const fetchReport = async () => {
    setLoading(true);
    setReportResult(null);
    try {
      const params = new URLSearchParams();
      params.append("list_type", listType);
      if (extensive) params.append("extensiveData", "true");
      
      const data = await apiFetch<any>(`/raportit/lahettaja_viite?${params.toString()}`);
      
      if (listType === "sender") {
        setReportResult(formatSenderList(data.items, extensive));
      } else {
        setReportResult(formatReferenceList(data.items, extensive));
      }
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
    a.download = `${listType}_list_report.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!reportResult) return;
    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.write(
        `<html><head><title>${listType === "sender" ? t("reports.fields.senderList") : t("reports.fields.referenceList")}</title><style>body{font-family:monospace;white-space:pre-wrap;font-size:12px;padding:2rem;}</style></head><body>${reportResult}</body></html>`
      );
      printWin.document.close();
      printWin.print();
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto h-full">
      {/* Top Section: Form Controls */}
      <div className="card p-6">
        <h2 className="text-xl font-bold mb-4">{t("reports.senderRefTitle")}</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* List Type Box */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-gray-700">{t("reports.fields.listType")}</h3>
            <div className="flex flex-col gap-2">
              <label className="inline-flex items-center gap-2 text-sm text-gray-800 cursor-pointer w-fit">
                <input
                  type="radio"
                  name="listType"
                  checked={listType === "sender"}
                  onChange={() => setListType("sender")}
                  className="w-4 h-4 shrink-0 text-[var(--accent)] focus:ring-[var(--accent)]"
                />
                <span>{t("reports.fields.senderList")}</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-gray-800 cursor-pointer w-fit">
                <input
                  type="radio"
                  name="listType"
                  checked={listType === "reference"}
                  onChange={() => setListType("reference")}
                  className="w-4 h-4 shrink-0 text-[var(--accent)] focus:ring-[var(--accent)]"
                />
                <span>{t("reports.fields.referenceList")}</span>
              </label>
            </div>
          </div>

          {/* Detail Level Box */}
          <div className="flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-gray-700">{t("reports.fields.options")}</h3>
            <div className="flex flex-col gap-2">
              <label className="inline-flex items-center gap-2 text-sm text-gray-800 cursor-pointer w-fit">
                <input
                  type="radio"
                  name="detailLevel"
                  checked={!extensive}
                  onChange={() => setExtensive(false)}
                  className="w-4 h-4 shrink-0 text-[var(--accent)] focus:ring-[var(--accent)]"
                />
                <span>{listType === "sender" ? t("reports.fields.conciseSenderList") : t("reports.fields.conciseReferenceList")}</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm text-gray-800 cursor-pointer w-fit">
                <input
                  type="radio"
                  name="detailLevel"
                  checked={extensive}
                  onChange={() => setExtensive(true)}
                  className="w-4 h-4 shrink-0 text-[var(--accent)] focus:ring-[var(--accent)]"
                />
                <span>{listType === "sender" ? t("reports.fields.extensiveSenderList") : t("reports.fields.extensiveReferenceList")}</span>
              </label>
            </div>
          </div>
        </div>

        {/* Action Buttons Bar */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={fetchReport}
            disabled={loading}
            className="btn-primary"
          >
            <FileText size={16} />
            {t("reports.buttons.generateList")}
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
