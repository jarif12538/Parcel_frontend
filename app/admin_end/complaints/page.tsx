"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_URL || "http://localhost:5000";

type Complaint = {
  id: string;
  trackingNumber: string | null;
  submittedByName: string | null;
  contactEmail: string;
  category: string;
  status: "open" | "resolved" | "rejected";
};

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchComplaints() {
      setLoading(true);
      setError(null);
      const query = new URLSearchParams({ page: String(page), limit: "25" });
      if (search.trim()) query.set("search", search.trim());
      if (statusFilter) query.set("status", statusFilter);
      try {
        // GET /admin/complaints
        const response = await fetch(`${API_URL}/admin/complaints?${query}`, { credentials: "include" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || `Failed to fetch complaints: ${response.status}`);
        if (active) {
          setComplaints(result.data);
          setTotal(result.pagination.total);
          setTotalPages(result.pagination.totalPages);
        }
      } catch (requestError) {
        console.error("Error fetching admin complaints:", requestError);
        if (active) {
          setComplaints([]);
          setError(requestError instanceof Error ? requestError.message : "Could not load complaints.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchComplaints();
    return () => { active = false; };
  }, [page, search, statusFilter]);

  async function updateComplaintStatus(complaint: Complaint, nextStatus: Complaint["status"]) {
    setUpdatingId(complaint.id);
    setActionError(null);
    try {
      // PATCH /admin/complaints/:complaintId/status
      const response = await fetch(`${API_URL}/admin/complaints/${encodeURIComponent(complaint.id)}/status`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || `Failed to update complaint: ${response.status}`);
      if (statusFilter && statusFilter !== nextStatus) {
        setComplaints((current) => current.filter((item) => item.id !== complaint.id));
        setTotal((current) => Math.max(0, current - 1));
      } else {
        setComplaints((current) => current.map((item) => item.id === complaint.id ? { ...item, status: nextStatus } : item));
      }
    } catch (requestError) {
      console.error("Error updating complaint:", requestError);
      setActionError(requestError instanceof Error ? requestError.message : "Could not update complaint.");
    } finally {
      setUpdatingId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 lg:px-9">
      <div className="mb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Support</p>
        <h1 className="text-2xl font-bold text-slate-950 sm:text-3xl">Complaints</h1>
        <p className="mt-2 text-sm text-slate-500">Review customer issues and resolve or reopen complaints.</p>
      </div>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">{loading ? "Loading complaints..." : `${total} complaints`}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-slate-200 px-3 text-sm"><option value="">All statuses</option>{["open", "resolved", "rejected"].map((item) => <option key={item} value={item}>{item}</option>)}</select>
            <input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search complaint or contact..." className="h-10 rounded-xl border border-slate-200 px-3 text-sm sm:w-64" />
          </div>
        </div>
        {error && <p role="alert" className="bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {actionError && <p role="alert" className="bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Tracking number", "Category", "Submitted by", "Contact", "Status", "Actions"].map((item) => <th key={item} className="px-5 py-3">{item}</th>)}</tr></thead>
            <tbody>
              {complaints.map((complaint) => <tr key={complaint.id} className="border-t border-slate-100">
                <td className="px-5 py-3.5 text-slate-700">{complaint.trackingNumber || "—"}</td><td className="px-5 py-3.5 text-slate-700">{complaint.category}</td><td className="px-5 py-3.5 text-slate-700">{complaint.submittedByName || "—"}</td><td className="px-5 py-3.5 text-slate-700">{complaint.contactEmail}</td><td className="px-5 py-3.5 text-slate-700">{complaint.status}</td><td className="px-5 py-3.5 text-right"><div className="flex justify-end gap-2">{complaint.status === "open" ? <><button type="button" disabled={updatingId === complaint.id} onClick={() => void updateComplaintStatus(complaint, "resolved")} className="rounded-lg border border-teal-200 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50 disabled:opacity-50">{updatingId === complaint.id ? "Saving..." : "Resolve"}</button><button type="button" disabled={updatingId === complaint.id} onClick={() => void updateComplaintStatus(complaint, "rejected")} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50">Reject</button></> : <button type="button" disabled={updatingId === complaint.id} onClick={() => void updateComplaintStatus(complaint, "open")} className="rounded-lg border border-teal-200 px-3 py-1.5 text-xs font-semibold text-teal-800 hover:bg-teal-50 disabled:opacity-50">Reopen</button>}</div></td>
              </tr>)}
              {!loading && complaints.length === 0 && <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-500">{error ? "Complaints are unavailable." : "No complaints found."}</td></tr>}
              {loading && <tr><td colSpan={6} className="px-5 py-12 text-center text-slate-500">Loading complaints...</td></tr>}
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
