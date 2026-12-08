"use client";

import { useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_URL || "http://localhost:5000";

type Assignment = {
  id: string;
  parcelId: string;
  trackingNumber: string;
  riderName: string;
  riderEmail: string;
  assignedByName: string | null;
  acceptedAt: string | null;
  assignmentStatus: string;
};

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [withdrawingId, setWithdrawingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function fetchAssignments() {
      setLoading(true);
      setError(null);
      const query = new URLSearchParams({ page: String(page), limit: "25" });
      if (search.trim()) query.set("search", search.trim());
      if (status) query.set("status", status);
      try {
        // GET /admin/assignments
        const response = await fetch(`${API_URL}/admin/assignments?${query}`, { credentials: "include" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || `Failed to fetch assignments: ${response.status}`);
        if (active) {
          setAssignments(result.data);
          setTotal(result.pagination.total);
          setTotalPages(result.pagination.totalPages);
        }
      } catch (requestError) {
        console.error("Error fetching admin assignments:", requestError);
        if (active) {
          setAssignments([]);
          setError(requestError instanceof Error ? requestError.message : "Could not load assignments.");
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    void fetchAssignments();
    return () => { active = false; };
  }, [page, search, status]);

  async function withdrawOffer(assignment: Assignment) {
    const reason = window.prompt("Why should this rider offer be withdrawn?", "Dispatch offer withdrawn.");
    if (reason === null) return;
    if (reason.trim().length < 3) {
      setActionError("Please enter a reason with at least 3 characters.");
      return;
    }
    setWithdrawingId(assignment.id);
    setActionError(null);
    try {
      // PATCH /admin/parcels/:parcelId/unassign
      const response = await fetch(`${API_URL}/admin/parcels/${encodeURIComponent(assignment.parcelId)}/unassign`, {
        method: "PATCH",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: reason.trim() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || `Failed to withdraw offer: ${response.status}`);
      if (status === "active") {
        setAssignments((current) => current.filter((item) => item.id !== assignment.id));
        setTotal((current) => Math.max(0, current - 1));
      } else {
        setAssignments((current) => current.map((item) => item.id === assignment.id ? { ...item, assignmentStatus: "withdrawn" } : item));
      }
    } catch (requestError) {
      console.error("Error withdrawing rider offer:", requestError);
      setActionError(requestError instanceof Error ? requestError.message : "Could not withdraw rider offer.");
    } finally {
      setWithdrawingId(null);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-7 sm:px-7 lg:px-9">
      <div className="mb-6">
        <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-teal-700">Operations</p>
        <h1 className="text-2xl font-bold text-slate-950 sm:text-3xl">Assignments</h1>
        <p className="mt-2 text-sm text-slate-500">Review parcel assignment history and withdraw offers awaiting a rider response.</p>
      </div>
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-slate-500">{loading ? "Loading assignments..." : `${total} assignments`}</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} className="h-10 rounded-xl border border-slate-200 px-3 text-sm"><option value="">All statuses</option>{["active", "rejected", "unassigned"].map((item) => <option key={item} value={item}>{item}</option>)}</select>
            <input type="search" value={search} onChange={(event) => { setSearch(event.target.value); setPage(1); }} placeholder="Search parcel or rider..." className="h-10 rounded-xl border border-slate-200 px-3 text-sm sm:w-64" />
          </div>
        </div>
        {error && <p role="alert" className="bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {actionError && <p role="alert" className="bg-red-50 px-4 py-3 text-sm text-red-700">{actionError}</p>}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr>{["Parcel", "Rider", "Rider email", "Assigned by", "Accepted at", "Assignment status", "Actions"].map((item) => <th key={item} className="px-5 py-3">{item}</th>)}</tr></thead>
            <tbody>
              {assignments.map((assignment) => <tr key={assignment.id} className="border-t border-slate-100">
                <td className="px-5 py-3.5 text-slate-800">{assignment.trackingNumber}</td><td className="px-5 py-3.5 text-slate-700">{assignment.riderName}</td><td className="px-5 py-3.5 text-slate-600">{assignment.riderEmail}</td><td className="px-5 py-3.5 text-slate-600">{assignment.assignedByName || "—"}</td><td className="px-5 py-3.5 text-slate-600">{assignment.acceptedAt || "—"}</td><td className="px-5 py-3.5 text-slate-600">{assignment.assignmentStatus}</td><td className="px-5 py-3.5 text-right">{assignment.assignmentStatus === "awaiting_response" ? <button type="button" disabled={withdrawingId === assignment.id} onClick={() => withdrawOffer(assignment)} className="rounded-lg border border-amber-200 px-3 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-50 disabled:opacity-50">{withdrawingId === assignment.id ? "Withdrawing..." : "Withdraw offer"}</button> : "—"}</td>
              </tr>)}
              {!loading && assignments.length === 0 && <tr><td colSpan={7} className="px-5 py-12 text-center text-slate-500">{error ? "Assignments are unavailable." : "No assignments found."}</td></tr>}
              {loading && <tr><td colSpan={7} className="px-5 py-12 text-center text-slate-500">Loading assignments...</td></tr>}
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
