"use client";

import { useState, useCallback } from "react";
import { FileText, Download, Printer } from "lucide-react";
import AutocompleteSearch from "@/components/ui/AutocompleteSearch";
import { getLahettajat } from "@/lib/api/suppliers";
import { apiFetch } from "@/lib/api/client";
import { useLanguage } from "@/contexts/LanguageContext";
import { ReportResponse, ReportItem } from "@/lib/reports/types";
import { formatStandardReport, standardReportToCsv } from "@/lib/reports/formatters";

export default function LahettajaReportForm() {
  const { t } = useLanguage();
  const [sender, setSender] = useState("");
  const [senderId, setSenderId] = useState("");
  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);
  const [reportData, setReportData] = useState<ReportItem[]>([]);

  const [options, setOptions] = useState({
    extensiveData: false,
    determinationMarks: false,
    seedData: false,
    actions: false,
    cultivationPurpose: false,
    sampleData: false,
    originData: false,
    department: false,
    lastInspection: false,
    allInspections: false,
  });

  const fetchSenderSuggestions = useCallback(async (query: string) => {
    if (query.length < 1) return [];
    const data = await getLahettajat(1, 15, query);
    return data.items.map((s) => s.lahettajan_nimi).filter((name): name is string => !!name);
  }, []);

  const handleToggleAll = (checked: boolean) => {
    setOptions({
      extensiveData: checked,
      determinationMarks: checked,
      seedData: checked,
      actions: checked,
      cultivationPurpose: checked,
      sampleData: checked,
      originData: checked,
      department: checked,
      lastInspection: checked,
      allInspections: checked,
    });
  };

  const handleCheckboxChange = (key: keyof typeof options) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    if (e && e.preventDefault) e.preventDefault();
    setLoading(true);
    setReportResult(null);
    setReportData([]);

    try {
      const params = new URLSearchParams();
      if (sender) params.append("sender", sender);
      if (senderId) params.append("senderId", senderId);
      
      if (options.extensiveData) params.append("extensiveData", "true");
      if (options.department) params.append("department", "true");
      if (options.lastInspection) params.append("lastInspection", "true");
      if (options.allInspections) params.append("allInspections", "true");
      if (options.determinationMarks) params.append("determinationMarks", "true");
      if (options.seedData) params.append("seedData", "true");
      if (options.actions) params.append("actions", "true");
      if (options.cultivationPurpose) params.append("cultivationPurpose", "true");
      if (options.sampleData) params.append("sampleData", "true");
      if (options.originData) params.append("originData", "true");

      const data = await apiFetch<ReportResponse>(`/raportit/lahettaja?${params.toString()}`);
      setReportData(data.items || []);
      
      const formatted = formatStandardReport("LÄHETTÄJÄRAPORTTI / SENDER REPORT", data.items || [], options);
      setReportResult(formatted);
    } catch (error) {
      console.error("Error generating report:", error);
      setReportResult("Virhe raportin luonnissa / Error generating report");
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
    a.download = "sender_report.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    if (!reportData || reportData.length === 0) return;
    const csv = standardReportToCsv(reportData);
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sender_report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!reportResult) return;
    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.write(
        `<html><head><title>${t("reports.senderTitle")}</title><style>body{font-family:monospace;white-space:pre-wrap;font-size:12px;padding:2rem;}</style></head><body>${reportResult}</body></html>`
      );
      printWin.document.close();
      printWin.print();
    }
  };

  const isAllChecked = Object.values(options).every(Boolean);

  const mainFields: { id: keyof typeof options; label: string }[] = [
    { id: "extensiveData", label: t("reports.fields.extensiveData") },
    { id: "determinationMarks", label: t("reports.fields.determinationMarks") },
    { id: "seedData", label: t("reports.fields.seedData") },
    { id: "actions", label: t("reports.fields.actions") },
    { id: "cultivationPurpose", label: t("reports.fields.cultivationPurpose") },
    { id: "sampleData", label: t("reports.fields.sampleData") },
    { id: "originData", label: t("reports.fields.originData") },
  ];

  const inspectionFields: { id: keyof typeof options; label: string }[] = [
    { id: "department", label: t("reports.fields.department") },
    { id: "lastInspection", label: t("reports.fields.lastInspection") },
    { id: "allInspections", label: t("reports.fields.allInspections") },
  ];

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto h-full">
      {/* Top Section: Form Controls */}
      <div className="card p-6">
        <h2 className="text-xl font-bold mb-4">{t("reports.senderTitle")}</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-700">{t("reports.fields.sender")}</label>
            <AutocompleteSearch
              value={sender}
              onChange={setSender}
              placeholder={t("reports.placeholders.searchSender")}
              fetchSuggestions={fetchSenderSuggestions}
            />
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-700">{t("reports.fields.senderAbbreviation")}</label>
            <input
              type="text"
              value={senderId}
              onChange={(e) => setSenderId(e.target.value)}
              className="w-full p-2 border rounded bg-white text-sm focus:ring-2 focus:ring-[var(--accent)] outline-none"
              style={{ borderColor: "var(--border)", color: "var(--foreground)" }}
            />
          </div>
        </div>

        <div className="mb-6">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">{t("reports.fields.options")}</h3>
          <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-semibold text-gray-500 uppercase">{t("reports.fields.basicInfo")}</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3">
                {mainFields.map((field) => (
                  <label key={field.id} className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={options[field.id as keyof typeof options]}
                      onChange={() => handleCheckboxChange(field.id as keyof typeof options)}
                      className="mt-0.5 w-4 h-4 rounded border-gray-300"
                    />
                    <span className="text-sm text-gray-800">{field.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <h4 className="text-xs font-semibold text-gray-500 uppercase">{t("reports.fields.inspectionAndDept")}</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-3">
                {inspectionFields.map((field) => (
                  <label key={field.id} className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={options[field.id as keyof typeof options]}
                      onChange={() => handleCheckboxChange(field.id as keyof typeof options)}
                      className="mt-0.5 w-4 h-4 rounded border-gray-300"
                    />
                    <span className="text-sm text-gray-800">{field.label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          
          <div className="mt-4 flex items-center p-3 bg-gray-50 rounded border border-gray-200 w-fit">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-800 cursor-pointer">
              <input
                type="checkbox"
                checked={isAllChecked}
                onChange={(e) => handleToggleAll(e.target.checked)}
                className="mt-0.5 w-4 h-4 rounded border-gray-300"
              />
              <span>{t("common.selectAll")}</span>
            </label>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={handleGenerate} disabled={loading} className="btn-primary">
            <FileText size={16} />
            {t("reports.buttons.generateSender")}
          </button>
          
          <button type="button" onClick={handlePrint} disabled={!reportResult} className="btn-secondary">
            <Printer size={16} />
            {t("common.print")}
          </button>
          
          <button type="button" onClick={handleDownload} disabled={!reportResult} className="btn-secondary">
            <Download size={16} />
            {t("reports.buttons.saveReportToTextFile")}
          </button>
          
          <button type="button" onClick={handleDownloadCsv} disabled={!reportData.length} className="btn-secondary">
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
