"use client";

import { useState, useCallback, useEffect } from "react";
import { FileText, Download, Printer } from "lucide-react";
import AutocompleteSearch from "@/components/ui/AutocompleteSearch";
import { useLanguage } from "@/contexts/LanguageContext";
import { apiFetch } from "@/lib/api/client";
import { LaajaOsastoResponse, LaajaOsastoItem } from "@/lib/reports/types";
import { formatLaajaOsastoReport } from "@/lib/reports/formatters";

export default function LaajaOsastoReportForm() {
  const { t } = useLanguage();
  
  const [taxon, setTaxon] = useState("");
  const [acquisitionNumber, setAcquisitionNumber] = useState("");
  const [department, setDepartment] = useState("");
  const [status, setStatus] = useState("Any");
  const [family, setFamily] = useState("Any");
  const [extensiveData, setExtensiveData] = useState(false);
  const [originData, setOriginData] = useState(false);
  const [includeDepartment, setIncludeDepartment] = useState(false);
  const [lastInspection, setLastInspection] = useState(false);
  const [allInspections, setAllInspections] = useState(false);
  const [determinationMarks, setDeterminationMarks] = useState(false);
  const [seedData, setSeedData] = useState(false);
  const [actions, setActions] = useState(false);
  const [cultivationPurpose, setCultivationPurpose] = useState(false);
  const [sampleData, setSampleData] = useState(false);
  const [emptyLines, setEmptyLines] = useState(false);
  const [compactReport, setCompactReport] = useState(false);
  
  const [onlyDepartmentNames, setOnlyDepartmentNames] = useState(false);
  const [sortBy, setSortBy] = useState("family");
  
  const [showAdditional, setShowAdditional] = useState(false);
  const [loading, setLoading] = useState(false);
  const [reportResult, setReportResult] = useState<string | null>(null);
  const [reportData, setReportData] = useState<LaajaOsastoItem[] | null>(null);
  
  const [statusList, setStatusList] = useState<string[]>(["Any"]);
  const [familyList, setFamilyList] = useState<string[]>(["Any"]);

  const handleSelectAll = () => {
    const isAllChecked = extensiveData && originData && includeDepartment && lastInspection && allInspections && determinationMarks && seedData && actions && cultivationPurpose && sampleData;
    const val = !isAllChecked;
    setExtensiveData(val);
    setOriginData(val);
    setIncludeDepartment(val);
    setLastInspection(val);
    setAllInspections(val);
    setDeterminationMarks(val);
    setSeedData(val);
    setActions(val);
    setCultivationPurpose(val);
    setSampleData(val);
  };

  useEffect(() => {
    async function loadDropdowns() {
      try {
        const statusData = await apiFetch<{ items: { NIMI?: string; nimi?: string }[] }>("/lista_status/?page_size=200");
        const statuses = statusData.items.map((s) => s.NIMI || s.nimi).filter((n): n is string => !!n);
        setStatusList(["Any", ...statuses]);
      } catch {
        setStatusList(["Any", "Active", "Deceased", "Transferred", "Unknown"]);
      }
      
      try {
        const familyData = await apiFetch<{ items: { NIMI?: string; nimi?: string }[] }>("/heimo/?page_size=500");
        const families = familyData.items.map((f) => f.NIMI || f.nimi).filter((n): n is string => !!n);
        setFamilyList(["Any", ...families]);
      } catch {
        setFamilyList(["Any"]);
      }
    }
    loadDropdowns();
  }, []);

  const fetchTaxonSuggestions = useCallback(async (query: string) => {
    if (query.length < 1) return [];
    const data = await apiFetch<{ items: { tieteellinen_nimi?: string }[] }>(`/taksoni/?search=${encodeURIComponent(query)}&page=1&page_size=15`);
    return data.items.map((t) => t.tieteellinen_nimi).filter((n): n is string => !!n);
  }, []);

  const fetchAcqSuggestions = useCallback(async (query: string) => {
    if (query.length < 1) return [];
    const data = await apiFetch<{ items: { hankintanumero?: string }[] }>(`/hankintatiedot/?search=${encodeURIComponent(query)}&page=1&page_size=15`);
    return data.items.map((a) => a.hankintanumero).filter((n): n is string => !!n);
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
      if (department) params.append("department_filter", department);
      if (taxon) params.append("taxon", taxon);
      if (acquisitionNumber) params.append("acquisition_number", acquisitionNumber);
      if (status && status !== "Any") params.append("status", status);
      if (family && family !== "Any") params.append("family", family);
      if (sortBy) params.append("sortBy", sortBy);
      
      if (extensiveData) params.append("extensiveData", "true");
      if (originData) params.append("originData", "true");
      if (includeDepartment) params.append("department", "true");
      if (lastInspection) params.append("lastInspection", "true");
      if (allInspections) params.append("allInspections", "true");
      if (determinationMarks) params.append("determinationMarks", "true");
      if (seedData) params.append("seedData", "true");
      if (actions) params.append("actions", "true");
      if (cultivationPurpose) params.append("cultivationPurpose", "true");
      if (sampleData) params.append("sampleData", "true");

      const data = await apiFetch<LaajaOsastoResponse>(`/raportit/laaja_osasto?${params.toString()}`);
      setReportData(data.items || []);

      const filters = {
        department: department || undefined,
        taxon: taxon || undefined,
        acquisitionNumber: acquisitionNumber || undefined,
        status: status !== "Any" ? status : undefined,
        family: family !== "Any" ? family : undefined,
      };

      const formatted = formatLaajaOsastoReport("LAAJA OSASTORAPORTTI / EXTENSIVE DEPARTMENT REPORT", data.items || [], filters);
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
    a.download = "extensive_department_report.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownloadCsv = () => {
    if (!reportData) return;
    
    const headers = ["Acquisition Number", "Scientific Name", "Family", "Department", "Extended Data"];
    const rows = reportData.map(item => [
      item.hankintanumero || "",
      item.tieteellinen_nimi || "",
      item.heimo || "",
      item.department || "",
      item.extended_data ? JSON.stringify(item.extended_data).replace(/"/g, '""') : ""
    ]);
    
    const csvContent = [
      headers.join(","), 
      ...rows.map(row => row.map(v => `"${v}"`).join(","))
    ].join("\n");
    
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "extensive_department_report.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (!reportResult) return;
    const printWin = window.open("", "_blank");
    if (printWin) {
      printWin.document.write(
        `<html><head><title>${t("reports.extensiveDeptTitle")}</title><style>body{font-family:monospace;white-space:pre-wrap;font-size:12px;padding:2rem;}</style></head><body>${reportResult}</body></html>`
      );
      printWin.document.close();
      printWin.print();
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-5xl mx-auto h-full">
      {/* Top Section: Form Controls */}
      <div className="card p-6">
        <h2 className="text-xl font-bold mb-4">{t("reports.extensiveDeptTitle")}</h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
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
              fetchSuggestions={fetchAcqSuggestions}
            />
          </div>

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

          <div className="flex flex-col gap-2">
            <label className="text-sm font-semibold text-gray-700">{t("reports.fields.family")}</label>
            <select
              value={family}
              onChange={(e) => setFamily(e.target.value)}
              className="w-full p-2 border rounded bg-white text-sm focus:ring-2 focus:ring-[var(--accent)] outline-none"
              style={{ borderColor: "var(--border)", color: "var(--foreground)" }}
            >
              {familyList.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-6 border border-gray-200 rounded p-4 bg-gray-50/50">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">{t("reports.fields.additionalOptions")}</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-3">
            <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={extensiveData} onChange={(e) => setExtensiveData(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-gray-300" />
              <span className="text-sm text-gray-800">{t("reports.fields.extensiveData")}</span>
            </label>
            <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={originData} onChange={(e) => setOriginData(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-gray-300" />
              <span className="text-sm text-gray-800">{t("reports.fields.originData")}</span>
            </label>
            <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={includeDepartment} onChange={(e) => setIncludeDepartment(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-gray-300" />
              <span className="text-sm text-gray-800">{t("reports.fields.placementData")}</span>
            </label>
            <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={lastInspection} onChange={(e) => setLastInspection(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-gray-300" />
              <span className="text-sm text-gray-800">{t("reports.fields.lastInspection")}</span>
            </label>
            <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={allInspections} onChange={(e) => setAllInspections(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-gray-300" />
              <span className="text-sm text-gray-800">{t("reports.fields.allInspections")}</span>
            </label>
            <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={determinationMarks} onChange={(e) => setDeterminationMarks(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-gray-300" />
              <span className="text-sm text-gray-800">{t("reports.fields.determinationMarks")}</span>
            </label>
            <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={seedData} onChange={(e) => setSeedData(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-gray-300" />
              <span className="text-sm text-gray-800">{t("reports.fields.seedData")}</span>
            </label>
            <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={actions} onChange={(e) => setActions(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-gray-300" />
              <span className="text-sm text-gray-800">{t("reports.fields.actions")}</span>
            </label>
            <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={cultivationPurpose} onChange={(e) => setCultivationPurpose(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-gray-300" />
              <span className="text-sm text-gray-800">{t("reports.fields.cultivationPurpose")}</span>
            </label>
            <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={sampleData} onChange={(e) => setSampleData(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-gray-300" />
              <span className="text-sm text-gray-800">{t("reports.fields.sampleData")}</span>
            </label>
            <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={onlyDepartmentNames} onChange={(e) => setOnlyDepartmentNames(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-gray-300" />
              <span className="text-sm text-gray-800">{t("reports.fields.onlyDepartmentNames")}</span>
            </label>
            <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={emptyLines} onChange={(e) => setEmptyLines(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-gray-300" />
              <span className="text-sm text-gray-800">{t("reports.fields.addEmptyLines")}</span>
            </label>
            <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
              <input type="checkbox" checked={compactReport} onChange={(e) => setCompactReport(e.target.checked)} className="mt-0.5 w-4 h-4 rounded border-gray-300" />
              <span className="text-sm text-gray-800">{t("reports.fields.printCompactReport")}</span>
            </label>
          </div>

          <div className="mt-4 flex flex-wrap gap-4">
            <div className="flex items-center p-3 bg-white rounded border border-gray-200 w-fit">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={extensiveData && originData && includeDepartment && lastInspection && allInspections && determinationMarks && seedData && actions && cultivationPurpose && sampleData}
                  onChange={handleSelectAll}
                  className="mt-0.5 w-4 h-4 rounded border-gray-300"
                />
                <span>{t("reports.fields.allAdditionalOptions")}</span>
              </label>
            </div>
            
            <div className="flex items-center p-3 bg-white rounded border border-gray-200">
              <span className="text-sm font-medium text-gray-700 mr-4">{t("reports.fields.sortBy")}:</span>
              <div className="flex items-center gap-4">
                <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
                  <input type="radio" name="sortBy" value="scientific_name" checked={sortBy === "scientific_name"} onChange={(e) => setSortBy(e.target.value)} className="w-4 h-4 text-[var(--accent)] focus:ring-[var(--accent)]" />
                  <span className="text-sm text-gray-800">{t("reports.sort.scientificName")}</span>
                </label>
                <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
                  <input type="radio" name="sortBy" value="acquisition_number" checked={sortBy === "acquisition_number"} onChange={(e) => setSortBy(e.target.value)} className="w-4 h-4 text-[var(--accent)] focus:ring-[var(--accent)]" />
                  <span className="text-sm text-gray-800">{t("reports.sort.acquisitionNumber")}</span>
                </label>
                <label className="grid grid-cols-[20px_1fr] items-start gap-2 cursor-pointer">
                  <input type="radio" name="sortBy" value="family" checked={sortBy === "family"} onChange={(e) => setSortBy(e.target.value)} className="w-4 h-4 text-[var(--accent)] focus:ring-[var(--accent)]" />
                  <span className="text-sm text-gray-800">{t("reports.sort.family")}</span>
                </label>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button type="button" onClick={handleGenerate} disabled={loading} className="btn-primary">
            <FileText size={16} />
            {t("reports.buttons.generateExtensiveDept")}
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
