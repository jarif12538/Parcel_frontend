"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_URL || "http://localhost:5000";

type AuditLog = {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  actorName: string | null;
  metadata: string | Record<string, unknown> | null;
  createdAt: string;
};

export default function AuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [search, setSearch] = useState("");
  const [entityType, setEntityType] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchAuditLogs() {
      setLoading(true);
      setError(null);
      const query = new URLSearchParams({ page: String(page), limit: "25" });
      if (search.trim()) query.set("search", search.trim());
      if (entityType) query.set("status", entityType);
      try {
        // GET /admin/audit-logs
        const response = await fetch(`${API_URL}/admin/audit-logs?${query}`, { credentials: "include" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || `Failed to fetch audit logs: ${response.status}`);
        if (active) {
          setLogs(result.data);
          setTotal(result.pagination.total);
          setTotalPages(result.pagination.totalPages);
        }
      } catch (requestError) {
        console.error("Error fetching admin audit logs:", requestError);
        if (active) {
          setLogs([]);
          setError(requestError instanceof Error ? requestError.message : "Could not load audit logs.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchAuditLogs();
    return () => { active = false; };
  }, [entityType, page, search]);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 lg:px-9">
      <div className="mb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">System</p>
        <h1 className="text-2xl font-bold text-slate-950 sm:text-3xl">Audit log</h1>
        <p className="mt-2 text-sm text-slate-500">Review admin activity and changes recorded in the system.</p>
      </div>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">{loading ? "Loading audit logs..." : `${total} records`}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input value={entityType} onChange={(event) => { setEntityType(event.target.value); setPage(1); }} placeholder="Filter entity type..." className="h-10 rounded-xl border border-slate-200 px-3 text-sm sm:w-48" />
            <input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search action or entity..." className="h-10 rounded-xl border border-slate-200 px-3 text-sm sm:w-64" />
          </div>
        </div>
        {error && <p role="alert" className="bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Action", "Entity", "Entity ID", "Performed by", "Date", "Details"].map((item) => <th key={item} className="px-5 py-3">{item}</th>)}</tr></thead>
            <tbody>
              {logs.map((log) => <tr key={log.id} className="border-t border-slate-100">
                <td className="px-5 py-3.5 text-slate-800">{log.action}</td><td className="px-5 py-3.5 text-slate-600">{log.entityType}</td><td className="px-5 py-3.5 text-slate-600">{log.entityId}</td><td className="px-5 py-3.5 text-slate-600">{log.actorName || "—"}</td><td className="px-5 py-3.5 text-slate-600">{log.createdAt}</td><td className="max-w-72 px-5 py-3.5 text-slate-600">{typeof log.metadata === "string" ? log.metadata : JSON.stringify(log.metadata ?? {})}</td>
              </tr>)}
              {!loading && logs.length === 0 && <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-500">{error ? "Audit logs are unavailable." : "No audit activity found."}</td></tr>}
              {loading && <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-500">Loading audit logs...</td></tr>}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          <span>Page {totalPages ? page : 0} of {totalPages}</span><div className="flex gap-2"><button type="button" disabled={loading || page <= 1} onClick={() => setPage(page - 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Previous</button><button type="button" disabled={loading || page >= totalPages} onClick={() => setPage(page + 1)} className="rounded-lg border px-3 py-1.5 disabled:opacity-40">Next</button></div>
        </div>
      </section>
    </div>
  );
}
