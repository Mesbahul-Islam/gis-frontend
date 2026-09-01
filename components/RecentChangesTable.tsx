"use client";

import { useEffect, useState } from "react";
import { getHankintatiedotPage } from "@/lib/api/acquisitions";
import type { Hankintatiedot } from "@/lib/types";

import { useLanguage } from "@/contexts/LanguageContext";

export function RecentChangesTable() {
  const { t } = useLanguage();
  const [acquisitions, setAcquisitions] = useState<Hankintatiedot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchAcquisitions() {
      try {
        // Find out the total number of items first
        const initial = await getHankintatiedotPage(1, 1);
        const total = initial.total;
        
        if (total === 0) {
          setAcquisitions([]);
          return;
        }

        // Fetch the last page (with page_size=100) to ensure we grab the newest items
        const pageSize = 100;
        const lastPage = Math.ceil(total / pageSize);
        const data = await getHankintatiedotPage(lastPage, pageSize);
        
        // Sort items by updated_at descending, falling back to created_at or hankintaID
        const recentItems = [...data.items]
          .sort((a, b) => {
            const timeA = a.updated_at ? new Date(a.updated_at).getTime() : (a.created_at ? new Date(a.created_at).getTime() : a.hankintaID);
            const timeB = b.updated_at ? new Date(b.updated_at).getTime() : (b.created_at ? new Date(b.created_at).getTime() : b.hankintaID);
            return timeB - timeA;
          })
          .slice(0, 50);
        setAcquisitions(recentItems);
      } catch (e) {
        console.error(e);
        setError(t("common.error"));
      } finally {
        setLoading(false);
      }
    }
    fetchAcquisitions();
  }, [t]);

  if (loading) {
    return <div className="card p-4 animate-pulse">{t("common.generating")}</div>;
  }

  if (error) {
    return <div className="card p-4 text-red-500">{error}</div>;
  }

  return (
    <div className="card mt-6">
      <h2 className="text-xl font-bold mb-4">{t("home.recentAcquisitions")}</h2>
      <div className="table-scroll">
        <table className="w-full text-sm text-left">
          <thead className="text-xs text-muted-foreground uppercase bg-gray-50 border-b">
            <tr>
              <th className="px-4 py-3">{t("home.tableId")}</th>
              <th className="px-4 py-3">{t("home.tableLastModified")}</th>
              <th className="px-4 py-3">{t("home.tableName")}</th>
              <th className="px-4 py-3">{t("home.tableReceivedAs")}</th>
            </tr>
          </thead>
          <tbody>
            {acquisitions.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-4 text-center text-muted-foreground">
                  {t("home.noAcquisitions")}
                </td>
              </tr>
            ) : (
              acquisitions.map((acq) => (
                <tr key={acq.hankintaID} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3">{acq.hankintanumero || "—"}</td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    {(() => {
                      if (acq.updated_at || acq.created_at) {
                        const date = new Date(acq.updated_at || acq.created_at!);
                        const day = String(date.getDate()).padStart(2, "0");
                        const month = String(date.getMonth() + 1).padStart(2, "0");
                        const year = date.getFullYear();
                        return `${day}/${month}/${year}`;
                      }
                      return acq.saapumispvm || "—";
                    })()}
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground">
                    {acq.hankintanimi || "—"}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {acq.millaisena_saatu || "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
