"use client";

import { useState, useEffect } from "react";
import { FileText, Download, Printer } from "lucide-react";
import { generateSpecialCollectionReport } from "@/lib/api/reports";
import { apiFetch } from "@/lib/api/client";
import { useLanguage } from "@/contexts/LanguageContext";

export default function SpecialCollectionReportForm() {
  const { t } = useLanguage();
  const [collection, setCollection] = useState("");
  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);
  const [collectionList, setCollectionList] = useState<string[]>([]);

  const [options, setOptions] = useState({
    extensiveData: false,
    department: false,
    lastInspection: false,
    allInspections: false,
    determinationMarks: false,
    seedData: false,
    actions: false,
    cultivationPurpose: false,
    sampleData: false,
    originData: false,
  });

  // Fetch collection names from the database
  useEffect(() => {
    async function loadCollections() {
      try {
        const data = await apiFetch<{ items: { nimi?: string }[] }>(
          "/lista_puutarhanerikoiskokoelma/?page_size=200"
        );
        const names = data.items
          .map((c) => c.nimi)
          .filter((n): n is string => !!n);
        setCollectionList(names);
        if (names.length > 0) setCollection(names[0]);
      } catch {
        setCollectionList(["Kumpula", "Kaisaniemi"]);
        setCollection("Kumpula");
      }
    }
    loadCollections();
  }, []);

  const handleToggleAll = (checked: boolean) => {
    setOptions({
      extensiveData: checked,
      department: checked,
      lastInspection: checked,
      allInspections: checked,
      determinationMarks: checked,
      seedData: checked,
      actions: checked,
      cultivationPurpose: checked,
      sampleData: checked,
      originData: checked,
    });
  };

  const handleCheckboxChange = (key: keyof typeof options) => {
    setOptions((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setReportResult(null);
    try {
      const response = await generateSpecialCollectionReport({
        collection_name: collection,
        ...options,
      });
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
    a.download = "special_collection_report.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!reportResult) return;
    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.write(
        `<html><head><title>${t("reports.specialCollectionTitle")}</title><style>body{font-family:monospace;white-space:pre-wrap;font-size:12px;padding:2rem;}</style></head><body>${reportResult}</body></html>`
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
    <form onSubmit={handleGenerate} className="space-y-6">
      {/* Collection Selector */}
      <div style={{ maxWidth: "400px" }}>
        <label
          className="block text-sm font-medium mb-1.5"
          style={{ color: "var(--foreground)" }}
        >
          {t("reports.fields.specialCollection")}
        </label>
        <select
          value={collection}
          onChange={(e) => setCollection(e.target.value)}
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
          {collectionList.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
      </div>

      {/* Include Fields */}
      <div
        style={{
          backgroundColor: "var(--surface, #f9fafb)",
          border: "1px solid var(--border)",
          borderRadius: "0.5rem",
          padding: "1.25rem",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "1rem",
            paddingBottom: "0.75rem",
            borderBottom: "1px solid var(--border)",
          }}
        >
          <h3 style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--foreground)", margin: 0 }}>
            {t("reports.fields.includeInReport")}
          </h3>
          <label
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              fontSize: "0.8125rem",
              color: "var(--muted)",
              cursor: "pointer",
            }}
          >
            <input
              type="checkbox"
              checked={isAllChecked}
              onChange={(e) => handleToggleAll(e.target.checked)}
              style={{ accentColor: "var(--accent)", width: "14px", height: "14px" }}
            />
            Select All
          </label>
        </div>

        <div style={{ display: "flex", gap: "2rem", alignItems: "flex-start" }}>
          {/* Left column: main fields */}
          <div style={{ flex: 1 }}>
            {mainFields.map((field) => (
              <label
                key={field.id}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  fontSize: "0.8125rem",
                  color: "var(--foreground)",
                  cursor: "pointer",
                  padding: "0.3rem 0",
                }}
              >
                <input
                  type="checkbox"
                  checked={options[field.id]}
                  onChange={() => handleCheckboxChange(field.id)}
                  style={{ accentColor: "var(--accent)", width: "14px", height: "14px", flexShrink: 0 }}
                />
                <span>{field.label}</span>
              </label>
            ))}
          </div>

          {/* Right column: inspection group */}
          <div style={{ flex: 1 }}>
            <div
              style={{
                border: "1px solid var(--border)",
                borderRadius: "0.375rem",
                padding: "0.875rem",
                backgroundColor: "var(--surface, #fff)",
              }}
            >
              <p
                style={{
                  fontSize: "0.6875rem",
                  fontWeight: 600,
                  color: "var(--muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.05em",
                  margin: "0 0 0.625rem 0",
                }}
              >
                {t("reports.fields.inspectionAndDept")}
              </p>
              {inspectionFields.map((field) => (
                <label
                  key={field.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    fontSize: "0.8125rem",
                    color: "var(--foreground)",
                    cursor: "pointer",
                    padding: "0.3rem 0",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={options[field.id]}
                    onChange={() => handleCheckboxChange(field.id)}
                    style={{ accentColor: "var(--accent)", width: "14px", height: "14px", flexShrink: 0 }}
                  />
                  <span>{field.label}</span>
                </label>
              ))}
            </div>
          </div>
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
          {loading ? t("common.generating") : t("reports.buttons.generateSpecialCollection")}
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
